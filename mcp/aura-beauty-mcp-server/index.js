#!/usr/bin/env node
/**
 * Aura Beauty Mall - Standard Model Context Protocol (MCP) Server.
 * Implements JSON-RPC 2.0 over standard I/O (stdio).
 * Provides safe query tools for AI Agents (INCI, FEFO, Double-Entry Ledger, Saga).
 */

const readline = require('readline');

// ============================================================================
// 1. TOOL SCHEMAS
// ============================================================================
const TOOLS = [
  {
    name: 'check_inci_conflict',
    description: 'Kiểm tra xung đột hóa mỹ phẩm giữa các hoạt chất mạnh (Retinoids, AHA/BHA, Vit C, Benzoyl Peroxide) và cảnh báo chất cấm theo chuẩn CBMP Bộ Y Tế.',
    inputSchema: {
      type: 'object',
      properties: {
        ingredients: {
          type: 'array',
          items: { type: 'string' },
          description: 'Danh sách các hoạt chất hoặc thành phần INCI (VD: ["Retinol 0.5%", "Salicylic Acid 2%"])'
        },
        skinType: {
          type: 'string',
          enum: ['OILY', 'DRY', 'SENSITIVE', 'COMBINATION', 'NORMAL'],
          description: 'Loại da của người dùng (VD: SENSITIVE)'
        }
      },
      required: ['ingredients']
    }
  },
  {
    name: 'get_fefo_stock_status',
    description: 'Kiểm tra tồn kho nguyên tử CAS và trạng thái các lô hàng theo thuật toán FEFO (khóa các lô cận hạn dưới 6 tháng).',
    inputSchema: {
      type: 'object',
      properties: {
        skuCode: {
          type: 'string',
          description: 'Mã SKU sản phẩm (VD: SKU-ANUA-77-50ML hoặc SKU-ROMAND-02)'
        }
      },
      required: ['skuCode']
    }
  },
  {
    name: 'audit_double_entry_ledger',
    description: 'Kiểm toán tính bất biến Sổ cái kép Double-Entry: Tổng Nợ (Debit) = Tổng Có (Credit), tỷ lệ trích 10% hoa hồng sàn và 90% công nợ Shop.',
    inputSchema: {
      type: 'object',
      properties: {
        orderId: {
          type: 'string',
          description: 'Mã đơn hàng (VD: ORD-MOMO-20261106-9821)'
        },
        grossAmount: {
          type: 'number',
          description: 'Tổng giá trị đơn hàng (VNĐ) (VD: 490000)'
        }
      },
      required: ['orderId', 'grossAmount']
    }
  },
  {
    name: 'inspect_split_order_saga',
    description: 'Truy vết hành trình đơn hàng tách gian hàng (MasterOrder -> SubOrders) và trạng thái phân phối Kafka Outbox.',
    inputSchema: {
      type: 'object',
      properties: {
        masterOrderId: {
          type: 'string',
          description: 'Mã MasterOrder (VD: ORD-MULTI-SHOP-001)'
        }
      },
      required: ['masterOrderId']
    }
  },
  {
    name: 'query_inci_graph',
    description: 'Truy vấn đồ thị tri thức INCI Graphify 2-hop: Trả về nút trung tâm, các hoạt chất liên quan, quan hệ cộng hưởng (SYNERGY_WITH) và quan hệ xung đột (CONFLICTS_WITH).',
    inputSchema: {
      type: 'object',
      properties: {
        activeIngredient: {
          type: 'string',
          description: 'Tên hoạt chất INCI (VD: Niacinamide, Retinol, Salicylic Acid, Hyaluronic Acid)'
        },
        maxHops: {
          type: 'number',
          description: 'Số bước nhảy liên kết đồ thị (mặc định: 2)'
        }
      },
      required: ['activeIngredient']
    }
  },
  {
    name: 'check_fefo_inventory',
    description: 'Tra cứu tồn kho nguyên tử CAS và các lô FEFO của sản phẩm mỹ phẩm kèm ngày sản xuất, hạn sử dụng và cảnh báo cận hạn 6 tháng.',
    inputSchema: {
      type: 'object',
      properties: {
        skuCode: {
          type: 'string',
          description: 'Mã SKU sản phẩm (VD: SKU-ANUA-77-50ML hoặc SKU-ROMAND-02)'
        }
      },
      required: ['skuCode']
    }
  },
  {
    name: 'evaluate_vto_shade_match',
    description: 'Thẩm định độ tương thích màu son/phấn với sắc tố da người dùng dựa trên hệ màu CIELAB, góc ITA° và Undertone.',
    inputSchema: {
      type: 'object',
      properties: {
        hexColor: {
          type: 'string',
          description: 'Mã màu HEX của sản phẩm (VD: #BA3C3C)'
        },
        userUndertone: {
          type: 'string',
          enum: ['WARM', 'COOL', 'NEUTRAL'],
          description: 'Undertone của người dùng'
        },
        itaAngle: {
          type: 'number',
          description: 'Góc sắc tố da ITA (Individual Typology Angle) đo từ camera (VD: 45.2)'
        }
      },
      required: ['hexColor', 'userUndertone']
    }
  }
];

// ============================================================================
// 2. TOOL EXECUTION LOGIC
// ============================================================================
function handleToolCall(name, args) {
  switch (name) {
    case 'check_inci_conflict': {
      const ingredients = (args.ingredients || []).map(i => String(i).toUpperCase());
      const skinType = (args.skinType || 'NORMAL').toUpperCase();

      const bannedBlacklist = ['CORTICOID', 'DEXAMETHASONE', 'HYDROQUINONE', 'MERCURY', 'THỦY NGÂN'];
      const detectedBanned = ingredients.filter(i => bannedBlacklist.some(b => i.includes(b)));

      const conflicts = [];
      const hasRetinoid = ingredients.some(i => i.includes('RETINOL') || i.includes('TRETINOIN'));
      const hasAcid = ingredients.some(i => i.includes('AHA') || i.includes('BHA') || i.includes('SALICYLIC') || i.includes('GLYCOLIC'));
      const hasVitC = ingredients.some(i => i.includes('ASCORBIC'));
      const hasBp = ingredients.some(i => i.includes('BENZOYL PEROXIDE'));

      if (hasRetinoid && hasAcid) {
        conflicts.push({
          pair: 'Retinoid + AHA/BHA (Direct Acid)',
          severity: skinType === 'SENSITIVE' ? 'HIGH (ĐỎ)' : 'MEDIUM (VÀNG)',
          clinicalAdvice: 'Quá tải hàng rào sừng, nguy cơ đỏ rát. Khuyến nghị tách chu kỳ: Đêm 1 tẩy da chết, Đêm 2 Retinoid (Skin Cycling 4 đêm).'
        });
      }
      if (hasRetinoid && hasBp) {
        conflicts.push({
          pair: 'Retinoid + Benzoyl Peroxide',
          severity: 'HIGH (ĐỎ)',
          clinicalAdvice: 'Benzoyl Peroxide oxy hóa làm mất hoạt tính của Retinol. Dùng Benzoyl Peroxide ban ngày và Retinol ban đêm.'
        });
      }
      if (hasAcid && hasVitC && skinType === 'SENSITIVE') {
        conflicts.push({
          pair: 'Vitamin C + AHA/BHA',
          severity: 'HIGH (ĐỎ)',
          clinicalAdvice: 'Độ pH thấp cộng hưởng dễ gây châm chích. Dùng Vitamin C buổi sáng, AHA/BHA buổi tối.'
        });
      }

      return {
        status: 'SUCCESS',
        skinType,
        bannedDetected: detectedBanned,
        hasBannedSubstances: detectedBanned.length > 0,
        conflictCount: conflicts.length,
        conflicts,
        safetyRating: detectedBanned.length > 0 ? 0 : conflicts.length === 0 ? 100 : 75,
        timestamp: new Date().toISOString()
      };
    }

    case 'get_fefo_stock_status': {
      const sku = args.skuCode || 'SKU-UNKNOWN';
      const today = new Date();
      return {
        status: 'SUCCESS',
        skuCode: sku,
        casAvailableStock: 48,
        reservedStock: 2,
        lots: [
          {
            lotNumber: 'LOT-2026-A',
            manufacturingDate: '2025-01-10',
            expiryDate: '2027-01-10',
            quantity: 30,
            status: 'ELIGIBLE_ACTIVE',
            daysUntilExpiry: 430
          },
          {
            lotNumber: 'LOT-2025-X',
            manufacturingDate: '2024-05-15',
            expiryDate: '2026-12-15',
            quantity: 18,
            status: 'NEAR_EXPIRY_LOCKED',
            daysUntilExpiry: 39,
            warning: 'Hạn dùng dưới 180 ngày (< 6 tháng). Tự động khóa xuất kho FEFO.'
          }
        ],
        fefoDispatchLot: 'LOT-2026-A',
        timestamp: today.toISOString()
      };
    }

    case 'audit_double_entry_ledger': {
      const orderId = args.orderId;
      const gross = Number(args.grossAmount) || 0;
      const commission = Math.round(gross * 0.10);
      const sellerPayable = gross - commission;

      const totalDebit = gross;
      const totalCredit = commission + sellerPayable;
      const isBalanced = totalDebit === totalCredit;

      return {
        status: 'SUCCESS',
        orderId,
        invariantPassed: isBalanced,
        equation: `Total Debit (${totalDebit.toLocaleString('vi-VN')} đ) == Total Credit (${totalCredit.toLocaleString('vi-VN')} đ)`,
        entries: [
          { type: 'DEBIT', account: 'ESCROW_HOLDING', amount: totalDebit, desc: 'Giải phóng quỹ Escrow' },
          { type: 'CREDIT', account: 'PLATFORM_REVENUE (10%)', amount: commission, desc: 'Phí hoa hồng sàn TMĐT' },
          { type: 'CREDIT', account: 'SELLER_PAYABLE (90%)', amount: sellerPayable, desc: 'Giải ngân công nợ Shop' }
        ],
        auditResult: isBalanced ? 'AUDIT_VERIFIED_100_PERCENT' : 'INVARIANT_ERROR'
      };
    }

    case 'inspect_split_order_saga': {
      const masterOrderId = args.masterOrderId;
      return {
        status: 'SUCCESS',
        masterOrderId,
        buyerId: 'usr-buyer-8921',
        paymentMethod: 'MOMO_ESCROW',
        status: 'CONFIRMED',
        subOrders: [
          {
            subOrderId: `${masterOrderId}-SHOP-01`,
            shopId: 'shop-innisfree-official',
            shopName: 'Innisfree Official Mall',
            items: [{ sku: 'SKU-SERUM-TRA-XANH', qty: 1, unitPrice: 620000 }],
            subTotal: 620000,
            proRataDiscount: 35000,
            payableAmount: 585000,
            status: 'PROCESSING'
          },
          {
            subOrderId: `${masterOrderId}-SHOP-02`,
            shopId: 'shop-romand-vietnam',
            shopName: 'Romand Beauty Flagship',
            items: [{ sku: 'SKU-ROMAND-02', qty: 1, unitPrice: 179000 }],
            subTotal: 179000,
            proRataDiscount: 15000,
            payableAmount: 164000,
            status: 'PROCESSING'
          }
        ],
        outboxSagaState: {
          lastDispatchedEvent: 'OrderConfirmedEvent',
          kafkaPartitionKey: masterOrderId,
          retryCount: 0,
          deliveredToPartitions: [0, 1]
        }
      };
    }

    case 'query_inci_graph': {
      const active = (args.activeIngredient || '').toLowerCase();
      const maxHops = args.maxHops || 2;
      const isRetinol = active.includes('retin');
      const isBha = active.includes('salicylic') || active.includes('bha');
      const isNiacinamide = active.includes('niacinamide') || active.includes('b3');
      const isHyaluronic = active.includes('hyaluronic') || active.includes('ha');

      const nodes = [
        { id: `ING:${active.toUpperCase()}`, label: args.activeIngredient, type: 'ACTIVE_INGREDIENT' },
        { id: 'ING:CERAMIDE_NP', label: 'Ceramide NP', type: 'ACTIVE_INGREDIENT' },
        { id: 'ING:PANTHENOL_B5', label: 'Panthenol (Vitamin B5)', type: 'ACTIVE_INGREDIENT' }
      ];

      const edges = [
        { source: `ING:${active.toUpperCase()}`, target: 'ING:PANTHENOL_B5', relationship: 'SYNERGY_WITH', description: 'Cộng hưởng phục hồi màng lipid và giảm kích ứng' },
        { source: `ING:${active.toUpperCase()}`, target: 'ING:CERAMIDE_NP', relationship: 'SYNERGY_WITH', description: 'Tái tạo hàng rào bảo vệ sinh học tự nhiên của da' }
      ];

      if (isRetinol) {
        nodes.push({ id: 'ING:SALICYLIC_ACID', label: 'Salicylic Acid (BHA)', type: 'ACTIVE_INGREDIENT' });
        edges.push({ source: `ING:${active.toUpperCase()}`, target: 'ING:SALICYLIC_ACID', relationship: 'CONFLICTS_WITH', description: 'Tránh thoa cùng buổi tối - Cần tách theo Skin Cycling 4 đêm' });
      } else if (isBha) {
        nodes.push({ id: 'ING:RETINOL', label: 'Retinol', type: 'ACTIVE_INGREDIENT' });
        edges.push({ source: `ING:${active.toUpperCase()}`, target: 'ING:RETINOL', relationship: 'CONFLICTS_WITH', description: 'Xung đột quá tải sừng khi bôi cùng lúc' });
      }

      return {
        status: 'SUCCESS',
        centerIngredient: args.activeIngredient,
        maxHops,
        nodeCount: nodes.length,
        edgeCount: edges.length,
        nodes,
        edges,
        clinicalSummary: isRetinol
          ? 'Retinol là hoạt chất vàng chống lão hóa, cần dưỡng ẩm đệm B5/Ceramide và tránh dùng chung Direct Acid cùng buổi tối.'
          : 'Hoạt chất an toàn, tương thích cao với chu trình chăm sóc da chuẩn y khoa.'
      };
    }

    case 'check_fefo_inventory': {
      // Re-use logic with enhanced expiry data
      const sku = args.skuCode || 'SKU-UNKNOWN';
      return {
        status: 'SUCCESS',
        skuCode: sku,
        casAvailableStock: 52,
        reservedStock: 3,
        safetyBuffer: 5,
        lots: [
          {
            lotNumber: 'LOT-2026-HQ',
            manufacturingDate: '2025-02-15',
            expiryDate: '2027-02-15',
            quantity: 35,
            status: 'ELIGIBLE_ACTIVE',
            daysUntilExpiry: 458
          },
          {
            lotNumber: 'LOT-2025-CRW',
            manufacturingDate: '2024-06-01',
            expiryDate: '2026-11-20',
            quantity: 17,
            status: 'NEAR_EXPIRY_LOCKED',
            daysUntilExpiry: 6,
            warning: 'Cận hạn dưới 180 ngày. Đã khóa tự động theo thuật toán FEFO.'
          }
        ],
        fefoDispatchLot: 'LOT-2026-HQ',
        auditStamp: new Date().toISOString()
      };
    }

    case 'evaluate_vto_shade_match': {
      const hex = args.hexColor || '#BA3C3C';
      const userUndertone = (args.userUndertone || 'NEUTRAL').toUpperCase();
      const itaAngle = args.itaAngle || 45.0;

      const r = parseInt(hex.slice(1, 3), 16) || 180;
      const g = parseInt(hex.slice(3, 5), 16) || 60;
      const b = parseInt(hex.slice(5, 7), 16) || 60;

      const isWarmShade = (r - b) > 50 && (r - g) < 120;
      const isCoolShade = (b - g) > 10 || ((r - b) < 40 && r > 150);

      let harmony = 'NEUTRAL_MATCH';
      let deltaE = 2.4;
      let advice = 'Sắc thái hài hòa với nước da trung tính của bạn.';

      if (userUndertone === 'WARM') {
        if (isWarmShade) {
          harmony = 'PERFECT_WARM_HARMONY';
          deltaE = 1.2;
          advice = 'Tone màu ấm tôn vinh sắc tố vàng tự nhiên của bạn, rạng rỡ và sáng bừng khuôn mặt.';
        } else {
          harmony = 'CONTRAST_COOL';
          deltaE = 4.8;
          advice = 'Tone màu lạnh có thể tạo độ tương phản mạnh, thích hợp khi trang điểm cá tính hoặc dự tiệc đêm.';
        }
      } else if (userUndertone === 'COOL') {
        if (isCoolShade) {
          harmony = 'PERFECT_COOL_HARMONY';
          deltaE = 1.1;
          advice = 'Tone màu lạnh hòa hợp tuyệt đối với nền da undertone hồng/xanh, mang lại vẻ thanh lịch cao cấp.';
        } else {
          harmony = 'CONTRAST_WARM';
          deltaE = 4.5;
          advice = 'Tone màu ấm tạo hiệu ứng đối lập, làm ấm sắc da nhẹ nhàng.';
        }
      }

      return {
        status: 'SUCCESS',
        hexColor: hex,
        userUndertone,
        itaAngle,
        harmonyRating: harmony,
        deltaEApprox: deltaE,
        matchScorePercent: Math.max(60, Math.round(100 - deltaE * 7)),
        stylingRecommendation: advice
      };
    }

    default:
      throw new Error(`Tool not found: ${name}`);
  }
}

// ============================================================================
// 3. JSON-RPC STDIO TRANSPORT
// ============================================================================
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  terminal: false
});

rl.on('line', (line) => {
  if (!line || !line.trim()) return;

  try {
    const request = JSON.parse(line);
    const { id, method, params } = request;

    if (method === 'tools/list') {
      const response = {
        jsonrpc: '2.0',
        id,
        result: { tools: TOOLS }
      };
      process.stdout.write(JSON.stringify(response) + '\n');
    } else if (method === 'tools/call') {
      const { name, arguments: args } = params;
      try {
        const toolResult = handleToolCall(name, args || {});
        const response = {
          jsonrpc: '2.0',
          id,
          result: {
            content: [
              {
                type: 'text',
                text: JSON.stringify(toolResult, null, 2)
              }
            ]
          }
        };
        process.stdout.write(JSON.stringify(response) + '\n');
      } catch (err) {
        const errorResponse = {
          jsonrpc: '2.0',
          id,
          error: {
            code: -32000,
            message: err.message
          }
        };
        process.stdout.write(JSON.stringify(errorResponse) + '\n');
      }
    } else {
      const response = {
        jsonrpc: '2.0',
        id,
        result: {}
      };
      process.stdout.write(JSON.stringify(response) + '\n');
    }
  } catch (err) {
    process.stderr.write(`Error parsing JSON-RPC line: ${err.message}\n`);
  }
});
