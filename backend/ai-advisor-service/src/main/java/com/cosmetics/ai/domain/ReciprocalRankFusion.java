package com.cosmetics.ai.domain;

import java.util.*;

/**
 * 3-Way Hybrid Reciprocal Rank Fusion (RRF) Domain Utility.
 * Combines:
 *  1. Dense Vector Semantic Search (pgvector HNSW)
 *  2. Sparse Lexical Search (BM25 / Keyword Match)
 *  3. Knowledge Graph Multi-Hop Traversal (Graphify)
 * Formula:
 *   RRF_Score(d) = w_dense / (k + rank_dense(d)) + w_lex / (k + rank_lex(d)) + w_graph / (k + rank_graph(d))
 */
public final class ReciprocalRankFusion {

    public static final int DEFAULT_K = 60;

    public record RankedItem<T>(
            T item,
            double rrfScore,
            int denseRank,
            int lexicalRank,
            int graphRank
    ) {
        public RankedItem(T item, double rrfScore, int denseRank, int lexicalRank) {
            this(item, rrfScore, denseRank, lexicalRank, -1);
        }
    }

    private ReciprocalRankFusion() {}

    /**
     * Tương thích ngược: Kết hợp 2 danh sách kết quả (Vector Search và Lexical Search).
     */
    public static <T> List<RankedItem<T>> fuse(List<T> denseResults, List<T> lexicalResults, int k) {
        return fuse3Way(denseResults, lexicalResults, List.of(), 1.0, 1.0, 0.0, k);
    }

    /**
     * Tam Giác Truy Xuất Lai 3 Chiều: Dense + Sparse Lexical + Knowledge Graph Traversal.
     */
    public static <T> List<RankedItem<T>> fuse3Way(
            List<T> denseResults,
            List<T> lexicalResults,
            List<T> graphResults,
            double wDense,
            double wLexical,
            double wGraph,
            int k
    ) {
        Map<T, Double> scoreMap = new HashMap<>();
        Map<T, Integer> denseRankMap = new HashMap<>();
        Map<T, Integer> lexicalRankMap = new HashMap<>();
        Map<T, Integer> graphRankMap = new HashMap<>();

        if (denseResults != null) {
            for (int rank = 0; rank < denseResults.size(); rank++) {
                T item = denseResults.get(rank);
                denseRankMap.put(item, rank + 1);
                double inc = wDense / (k + rank + 1);
                scoreMap.put(item, scoreMap.getOrDefault(item, 0.0) + inc);
            }
        }

        if (lexicalResults != null) {
            for (int rank = 0; rank < lexicalResults.size(); rank++) {
                T item = lexicalResults.get(rank);
                lexicalRankMap.put(item, rank + 1);
                double inc = wLexical / (k + rank + 1);
                scoreMap.put(item, scoreMap.getOrDefault(item, 0.0) + inc);
            }
        }

        if (graphResults != null) {
            for (int rank = 0; rank < graphResults.size(); rank++) {
                T item = graphResults.get(rank);
                graphRankMap.put(item, rank + 1);
                double inc = wGraph / (k + rank + 1);
                scoreMap.put(item, scoreMap.getOrDefault(item, 0.0) + inc);
            }
        }

        List<RankedItem<T>> ranked = new ArrayList<>();
        for (Map.Entry<T, Double> entry : scoreMap.entrySet()) {
            T item = entry.getKey();
            double score = entry.getValue();
            int denseRank = denseRankMap.getOrDefault(item, -1);
            int lexicalRank = lexicalRankMap.getOrDefault(item, -1);
            int graphRank = graphRankMap.getOrDefault(item, -1);
            ranked.add(new RankedItem<>(item, score, denseRank, lexicalRank, graphRank));
        }

        ranked.sort(Comparator.comparingDouble(RankedItem<T>::rrfScore).reversed());
        return List.copyOf(ranked);
    }
}
