---
description: Naive RAG 的基本流程、Advanced RAG 的三阶段优化，以及 Agentic RAG 的动态检索。
outline: [2, 3]
aside: true
---

# 第 1 节 · RAG（检索增强生成）

RAG（Retrieval-Augmented Generation）是一种将外部知识检索与大语言模型生成相结合的技术。它在推理时动态检索外部知识，用检索结果增强模型的上下文，从而在保持模型参数固定的情况下，帮助提高回答的准确性、时效性和可靠性。

## 1. Naive RAG

Naive RAG 是基础的 RAG 架构，采用固定的「检索 → 增强 → 生成」流程。

::: algorithm Naive RAG 流程
### 索引构建（Indexing）
文档解析（Document Parsing） → 文本切分（Chunking） → 文本向量化（Embedding） → 向量存储与索引（Vector Database）。

### 检索与生成（Retrieval & Generation）
用户问题（User Query） → 问题向量化（Query Embedding） → 取相似度最高的 K 个片段（Top-K Retrieval） → 上下文增强（Augmentation） → 模型生成（LLM Generation）。
:::

## 2. Advanced RAG {#advanced-rag}

Advanced RAG 在 Naive RAG 的基础上，对检索前、检索中和检索后分别进行优化，以提高检索的准确性、召回率和上下文质量。用户问题依次经过查询准备、候选召回和上下文筛选，再交给 LLM 生成回答。[检索增强生成综述](https://arxiv.org/html/2312.10997v5)

### 2.1 检索前优化（Pre-Retrieval） {#pre-retrieval}
检索前优化解决「拿什么去搜」。用户的问题可能省略对话中提过的对象，也可能把几个信息需求合在一句话里。系统先补齐指代、拆开子问题或换一种表达，把用户意图转化为更容易匹配到相关资料的查询。

- 查询改写（Query Rewrite）结合对话历史，把模糊或不完整的问题改写为独立、明确的检索问题。
- 查询分解（Query Decomposition）将复杂问题拆成多个子问题，分别检索后汇总结果。
- 多查询检索（Multi-Query Retrieval）从不同角度重新表述同一个问题，通过多次检索扩大覆盖范围。
- 查询扩展（Query Expansion）为原始查询补充同义词、专业术语和相关关键词。
- 假设文档嵌入（HyDE）先让 LLM 生成一段假设文档，再对这段文字进行向量化，用它匹配知识库里的真实文档。
- 其他方式包括 Step-back Prompting 和 Query Routing。

### 2.2 检索中优化（Retrieval） {#retrieval}
检索中优化解决「怎样把证据找齐」。查询准备好之后，检索器要从知识库中召回能回答问题的候选片段。关键词检索能抓住编号和术语，向量检索能匹配意思相近的不同表述。两路检索可以互补，索引结构也决定了能否同时找到具体段落及其上下文。

- 稀疏检索（Sparse Retrieval）用 BM25、TF-IDF 等方法匹配关键词，适合查找精确术语、编号和函数名。
- 稠密检索（Dense Retrieval）用嵌入模型将文本转为向量，再按向量相似度查找语义相关的内容。
- 混合检索（Hybrid Retrieval）结合稀疏检索和稠密检索，同时利用关键词匹配与语义匹配。倒数排名融合（RRF）可用于合并多路检索结果。
- 父子文档检索（Parent-Child Retrieval）先匹配较小的子片段，再返回较大的父片段，以保留完整上下文。
- 层次化检索（RAPTOR）递归地对文本片段进行聚类和摘要，构建多层知识树，支持在不同抽象层次上检索。
- 图检索增强（GraphRAG）提取实体及关系，利用图结构支持关联检索、多跳查询和全局分析。
- 元数据过滤（Metadata Filtering）按文档属性约束检索范围。

### 2.3 检索后优化（Post-Retrieval） {#post-retrieval}
检索后优化解决「把哪些证据交给模型」。初步召回的候选可能重复，有的只是主题相近，有的才直接回答问题。系统在上下文窗口的预算内对候选进一步排序、去重和压缩，优先保留能支持答案的片段。评估发现证据不足时，可以触发重新检索。

- 重排序（Reranking）使用交叉编码器（Cross-Encoder）或 LLM 联合分析查询和候选文档，重新判断相关性。
- 最大边际相关性（MMR）同时考虑候选与查询的相关性，以及它和已选片段的重复程度，兼顾相关性与多样性。
- 去重（Deduplication）移除重复或高度相似的文档，节省上下文窗口。
- 上下文压缩（Context Compression）通过关键句提取、摘要或 token 压缩减少无关信息。
- 上下文重排（Context Reordering）调整已选片段在提示词中的位置和顺序。
- 检索评估（Retrieval Evaluation）判断结果是否相关、充分和可靠，必要时触发重新检索。

## 3. Agentic RAG

Agentic RAG 将 RAG 与 Agent 相结合，把检索变成 Agent 可以选择和执行的动作。Agent 根据当前任务状态和已有证据决定下一步，将检索转化为动态的序列决策过程。

### 3.1 Agent 可以决定什么
- When to Retrieve：什么时候需要检索。
- What to Retrieve：需要检索什么知识。
- Where to Retrieve：从哪个知识库或数据源检索。
- How to Retrieve：使用哪种检索算法或策略。
- Whether to Retrieve Again：当前知识是否充分，是否需要继续检索。
- When to Stop：什么时候结束检索并生成最终回答。

### 3.2 Agentic RAG 在 Harness 中的实现
Harness 将不同的检索能力封装成工具，并通过函数调用（Function Calling）提供给 LLM。

```python
tools = {
    "vector_search": vector_search,
    "keyword_search": keyword_search,
    "graph_search": graph_search,
    "web_search": web_search,
    "memory_search": memory_search,
    "read_document": read_document,
}
```

LLM 根据当前任务状态选择合适的工具，Harness 执行检索，并把结果作为观察（Observation）返回给模型。
