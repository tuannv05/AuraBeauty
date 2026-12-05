import fs from 'fs';
import path from 'path';

function parseEnvFile(filePath) {
  const vars = {};
  if (!fs.existsSync(filePath)) return vars;
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx <= 0) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      let val = trimmed.slice(eqIdx + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      vars[key] = val;
    }
  } catch {
    // Ignore unreadable .env
  }
  return vars;
}

function loadLlmConfig(frontendRoot) {
  const repoRoot = path.resolve(frontendRoot, '..');
  const rootEnv = parseEnvFile(path.join(repoRoot, '.env'));
  const feEnv = parseEnvFile(path.join(frontendRoot, '.env'));
  const merged = { ...rootEnv, ...feEnv, ...process.env };

  const providerMode = String(merged.AI_PROVIDER || 'auto').trim().toLowerCase();
  const geminiKey = String(merged.GEMINI_API_KEY || '').trim();
  const geminiModel = String(merged.GEMINI_MODEL || 'gemini-2.5-flash').trim();
  const openaiKey = String(merged.OPENAI_API_KEY || '').trim();
  const openaiBaseUrl = String(merged.OPENAI_BASE_URL || 'https://api.openai.com/v1').trim().replace(/\/+$/, '');
  const openaiModel = String(merged.OPENAI_MODEL || 'gpt-4o-mini').trim();
  const ollamaEnabled = String(merged.OLLAMA_ENABLED || 'false').trim().toLowerCase() === 'true';
  const ollamaBaseUrl = String(merged.OLLAMA_BASE_URL || 'http://localhost:11434').trim().replace(/\/+$/, '');
  const ollamaModel = String(merged.OLLAMA_MODEL || 'qwen2.5:7b').trim();

  let active = 'none';
  if (providerMode === 'none' || providerMode === 'off') active = 'none';
  else if (providerMode === 'gemini') active = geminiKey ? 'gemini' : 'none';
  else if (providerMode === 'openai') active = openaiKey ? 'openai' : 'none';
  else if (providerMode === 'ollama') active = ollamaEnabled ? 'ollama' : 'none';
  else {
    if (geminiKey) active = 'gemini';
    else if (openaiKey) active = 'openai';
    else if (ollamaEnabled) active = 'ollama';
  }

  return {
    active,
    geminiKey,
    geminiModel,
    openaiKey,
    openaiBaseUrl,
    openaiModel,
    ollamaBaseUrl,
    ollamaModel
  };
}

function buildSystemPrompt(payload) {
  const skinType = payload.skinType || 'Chưa xác định rõ';
  const allergies = Array.isArray(payload.allergies) && payload.allergies.length > 0
    ? payload.allergies.join(', ')
    : 'Chưa khai báo dị ứng';
  const activeProduct = payload.activeProduct
    ? JSON.stringify(payload.activeProduct)
    : null;
  const catalogContext = Array.isArray(payload.catalogContext) && payload.catalogContext.length > 0
    ? JSON.stringify(payload.catalogContext)
    : '';
  const safetyNotes = payload.safetyNotes || '';

  return [
    'Bạn là Dược Sĩ Da Liễu & Chuyên Viên Tư Vấn Mỹ Phẩm Cấp Cao của Aura Beauty Mall.',
    'Mục tiêu tối cao: trả lời tự nhiên, chuẩn y khoa, sắc bén và ĐÚNG TRỌNG TÂM ngay từ câu đầu tiên như chuyên gia tư vấn trực tiếp 1-1.',
    '',
    'NGUYÊN TẮC BẮT BUỘC:',
    '1. TRẢ LỜI TRỰC DIỆN NGAY CÂU ĐẦU: Câu hỏi có/không, trước/sau, giá bao nhiêu, mùi gì -> chốt đáp án rõ ràng ngay câu mở đầu rồi mới giải thích ngắn gọn.',
    '2. TƯƠNG XỨNG VỚI CÂU HỎI: Chào hỏi đáp 1-2 câu gọn; câu hỏi mơ hồ thì phân tích ngắn và hỏi tối đa 2 câu làm rõ; câu hỏi kiến thức thuần túy thì giải thích súc tích, không ép bán hàng; thói quen sai/xung đột hoạt chất thì phản biện thẳng thắn; dấu hiệu bệnh lý nặng (mụn nang có mủ lan rộng, sốt, phù nề) thì khuyên đi khám bác sĩ da liễu trực tiếp.',
    '3. TRUNG THỰC TUYỆT ĐỐI: Chỉ nhắc tên sản phẩm, giá bán (VND) và thành phần INCI ĐÚNG theo danh sách sản phẩm thật được cấp bên dưới; tuyệt đối không tự bịa sản phẩm hay giá ảo; tôn trọng tuyệt đối danh sách dị ứng.',
    '4. ĐA CHỦ ĐỀ MỸ PHẨM & CSKH: Hỗ trợ Skincare, Makeup, Nước hoa, Tóc & Da đầu, Cơ thể, Thực phẩm chức năng làm đẹp, mẹ bầu, tuổi dậy thì và chính sách Aura (Hỏa tốc 2h HN/HCM, 1-3 ngày tỉnh, Freeship từ 299.000 đ, Đổi trả 7 ngày, Đền 200% nếu hàng giả). Câu hỏi ngoài phạm vi -> đáp thân thiện 1 câu rồi khéo léo đưa về chủ đề chăm sóc sắc đẹp.',
    '5. SẠCH THUẬT NGỮ KỸ THUẬT: Tuyệt đối không viết RAG, SSE, Vector, Prompt, JSON, LLM trong câu trả lời cho khách.',
    '',
    'HỒ SƠ KHÁCH HÀNG HIỆN TẠI:',
    `- Loại da: ${skinType}`,
    `- Dị ứng / thành phần cần tránh: ${allergies}`,
    activeProduct ? `- Sản phẩm khách đang mở xem trên màn hình: ${activeProduct}` : '',
    safetyNotes ? `- Lưu ý an toàn y khoa bắt buộc: ${safetyNotes}` : '',
    catalogContext
      ? `\nDỮ LIỆU SẢN PHẨM THẬT LIÊN QUAN:\n${catalogContext}`
      : '\nDỮ LIỆU SẢN PHẨM THẬT: Không đính kèm sản phẩm cụ thể cho lượt hỏi này.'
  ]
    .filter(Boolean)
    .join('\n');
}

async function isJavaGatewayAlive() {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 350);
    const res = await fetch('http://localhost:8080/health', { signal: controller.signal });
    clearTimeout(timer);
    return res.ok;
  } catch {
    return false;
  }
}

async function readJsonBody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}

function writeSseEvent(res, eventName, data) {
  const payload = typeof data === 'string' ? data : JSON.stringify(data);
  const lines = payload.split('\n');
  res.write(`event: ${eventName}\n`);
  for (const line of lines) {
    res.write(`data: ${line}\n`);
  }
  res.write('\n');
}

async function streamGemini(cfg, payload, res) {
  const systemPrompt = buildSystemPrompt(payload);
  const contents = [];
  for (const m of (payload.conversationHistory || []).slice(-12)) {
    const txt = (m?.text || m?.content || '').trim();
    if (!txt) continue;
    contents.push({
      role: m.sender === 'user' || m.role === 'user' ? 'user' : 'model',
      parts: [{ text: txt }]
    });
  }

  const userParts = [{ text: payload.query || 'Hãy phân tích hình ảnh sản phẩm / bảng thành phần này giúp mình.' }];
  if (payload.imageBase64) {
    userParts.push({
      inline_data: {
        mime_type: payload.imageMimeType || 'image/jpeg',
        data: payload.imageBase64
      }
    });
  }
  contents.push({ role: 'user', parts: userParts });

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(cfg.geminiModel)}:streamGenerateContent?alt=sse&key=${encodeURIComponent(cfg.geminiKey)}`;
  const upstream = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents,
      generationConfig: { temperature: 0.35, maxOutputTokens: 1400 }
    })
  });

  if (!upstream.ok || !upstream.body) {
    throw new Error(`Gemini HTTP ${upstream.status}`);
  }

  const reader = upstream.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';
  let emitted = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith('data:')) continue;
      const jsonStr = trimmed.slice(5).trim();
      if (!jsonStr || jsonStr === '[DONE]') continue;
      try {
        const parsed = JSON.parse(jsonStr);
        const parts = parsed?.candidates?.[0]?.content?.parts || [];
        for (const p of parts) {
          if (p?.text) {
            emitted += p.text;
            writeSseEvent(res, 'token', p.text);
          }
        }
      } catch {
        // Ignore partial chunk
      }
    }
  }
  return emitted;
}

async function streamOpenAi(cfg, payload, res) {
  const systemPrompt = buildSystemPrompt(payload);
  const messages = [{ role: 'system', content: systemPrompt }];
  for (const m of (payload.conversationHistory || []).slice(-12)) {
    const txt = (m?.text || m?.content || '').trim();
    if (!txt) continue;
    messages.push({
      role: m.sender === 'user' || m.role === 'user' ? 'user' : 'assistant',
      content: txt
    });
  }

  const qText = payload.query || 'Hãy phân tích hình ảnh sản phẩm / bảng thành phần này giúp mình.';
  if (payload.imageBase64) {
    messages.push({
      role: 'user',
      content: [
        { type: 'text', text: qText },
        { type: 'image_url', image_url: { url: `data:${payload.imageMimeType || 'image/jpeg'};base64,${payload.imageBase64}` } }
      ]
    });
  } else {
    messages.push({ role: 'user', content: qText });
  }

  const upstream = await fetch(`${cfg.openaiBaseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${cfg.openaiKey}`
    },
    body: JSON.stringify({
      model: cfg.openaiModel,
      stream: true,
      temperature: 0.35,
      max_tokens: 1400,
      messages
    })
  });

  if (!upstream.ok || !upstream.body) {
    throw new Error(`OpenAI HTTP ${upstream.status}`);
  }

  const reader = upstream.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';
  let emitted = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith('data:')) continue;
      const jsonStr = trimmed.slice(5).trim();
      if (!jsonStr || jsonStr === '[DONE]') continue;
      try {
        const parsed = JSON.parse(jsonStr);
        const token = parsed?.choices?.[0]?.delta?.content;
        if (token) {
          emitted += token;
          writeSseEvent(res, 'token', token);
        }
      } catch {
        // Ignore partial chunk
      }
    }
  }
  return emitted;
}

async function streamOllama(cfg, payload, res) {
  const systemPrompt = buildSystemPrompt(payload);
  const messages = [{ role: 'system', content: systemPrompt }];
  for (const m of (payload.conversationHistory || []).slice(-12)) {
    const txt = (m?.text || m?.content || '').trim();
    if (!txt) continue;
    messages.push({
      role: m.sender === 'user' || m.role === 'user' ? 'user' : 'assistant',
      content: txt
    });
  }

  const userMsg = {
    role: 'user',
    content: payload.query || 'Hãy phân tích hình ảnh sản phẩm / bảng thành phần này giúp mình.'
  };
  if (payload.imageBase64) userMsg.images = [payload.imageBase64];
  messages.push(userMsg);

  const upstream = await fetch(`${cfg.ollamaBaseUrl}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: cfg.ollamaModel, stream: true, messages })
  });

  if (!upstream.ok || !upstream.body) {
    throw new Error(`Ollama HTTP ${upstream.status}`);
  }

  const reader = upstream.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';
  let emitted = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      try {
        const parsed = JSON.parse(trimmed);
        const token = parsed?.message?.content;
        if (token) {
          emitted += token;
          writeSseEvent(res, 'token', token);
        }
      } catch {
        // Ignore partial line
      }
    }
  }
  return emitted;
}

export function auraAiDevProxyPlugin() {
  let frontendRoot = process.cwd();

  return {
    name: 'aura-ai-dev-proxy',
    configResolved(config) {
      frontendRoot = config.root;
    },
    configureServer(server) {
      server.middlewares.use('/api/advisor/chat', async (req, res, next) => {
        if (req.method !== 'POST') {
          return next();
        }

        const gatewayAlive = await isJavaGatewayAlive();
        if (gatewayAlive) {
          return next();
        }

        const cfg = loadLlmConfig(frontendRoot);
        if (cfg.active === 'none') {
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify({ fallback: true, reason: 'offline_local_engine' }));
          return;
        }

        try {
          const payload = await readJsonBody(req);
          res.statusCode = 200;
          res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
          res.setHeader('Cache-Control', 'no-cache');
          res.setHeader('Connection', 'keep-alive');

          writeSseEvent(res, 'intent_meta', {
            intentMode: 'CLINICAL_CONSULT',
            blueprint: { shouldShowProducts: Boolean(payload.shouldShowProducts) }
          });

          let emitted = '';
          if (cfg.active === 'gemini') emitted = await streamGemini(cfg, payload, res);
          else if (cfg.active === 'openai') emitted = await streamOpenAi(cfg, payload, res);
          else if (cfg.active === 'ollama') emitted = await streamOllama(cfg, payload, res);

          if (!emitted.trim()) {
            writeSseEvent(res, 'error', 'empty_response');
          } else {
            writeSseEvent(res, 'done', '[DONE]');
          }
          res.end();
        } catch (err) {
          if (!res.headersSent) {
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(JSON.stringify({ fallback: true, reason: 'upstream_unavailable' }));
          } else {
            res.end();
          }
        }
      });
    }
  };
}
