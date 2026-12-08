---
description: Naive RAG 的基本流程、Advanced RAG 的三阶段优化，以及 Agentic RAG 的动态检索。
outline: [2, 3]
aside: true
pageClass: rag-article
---

<style src="./rag.css"></style>

# 第 1 节 · RAG（检索增强生成）

RAG（Retrieval-Augmented Generation）是一种将外部知识检索与大语言模型生成相结合的技术。它在推理时动态检索外部知识，用检索结果增强模型的上下文，从而在保持模型参数固定的情况下，帮助提高回答的准确性、时效性和可靠性。

## 1. Naive RAG

Naive RAG 是基础的 RAG 架构，采用固定的「检索 → 增强 → 生成」流程。建库阶段把外部文档整理成可检索的片段并建立索引。问答阶段用用户的问题查找相关片段，再把取回的原文作为模型生成答案时的上下文。[检索增强生成综述](https://arxiv.org/html/2312.10997v5#S2.SS1)

<figure class="rag-flow" aria-label="Naive RAG 流程">
  <p class="rag-flow-title">Indexing（索引构建阶段）</p>
  <ol class="rag-flow-steps" role="list">
    <li class="rag-flow-node">Document Parsing（文档解析）</li>
    <li class="rag-flow-node">Chunking（文本切分）</li>
    <li class="rag-flow-node">Embedding（文本向量化）</li>
    <li class="rag-flow-node rag-flow-retrieval">Vector Database（向量存储与索引）</li>
  </ol>
  <p class="rag-flow-title rag-flow-divider">Retrieval &amp; Generation（检索与生成阶段）</p>
  <ol class="rag-flow-steps" role="list">
    <li class="rag-flow-node">User Query（用户问题）</li>
    <li class="rag-flow-node">Query Embedding（问题向量化）</li>
    <li class="rag-flow-node rag-flow-retrieval">Top-K Retrieval（相似度检索）</li>
    <li class="rag-flow-node">Augmentation（上下文增强）</li>
    <li class="rag-flow-node rag-flow-generation">LLM Generation（模型生成）</li>
  </ol>
</figure>

### 索引构建（Indexing）
1. 文档解析。把不同格式的原始文档转成统一的文本表示，尽量保留标题、段落和表格等结构。解析阶段也记录文档来源，以便后续定位原文和返回出处。
2. 文本切分。把解析后的长文档拆成可独立检索的片段，通常按标题、段落或长度划分。切分决定了检索的粒度。较小的片段容易精确定位信息，较大的片段能保留更多上下文。切分时应尽量让主要内容和它的适用条件处于同一片段。
3. 文本向量化。嵌入模型（Embedding Model）把每个片段编码成固定维度的向量。检索器随后通过比较向量来估计语义相关性，因此也有机会找到措辞不同、含义相近的文本。
4. 向量存储与索引。把每个向量和片段编号关联起来，同时保存原文和出处，或保留可取回它们的引用。索引支持快速查找与查询向量相近的片段编号，系统再根据编号取回原文。建好的索引可供多次问答使用，资料更新时再更新相应条目。

### 检索与生成（Retrieval & Generation）
1. 接收用户问题。基础流程直接使用原问题发起检索，同时保留这条问题作为生成模型的任务输入。
2. 问题向量化。用与文档编码器配套的查询编码器，把问题表示成同一向量空间中的向量。建库阶段已完成文档编码，因此每次问答只需为当前问题计算查询向量。
3. Top-K 检索。向量索引用相似度给库中的片段排序，返回排名靠前的 K 条候选，系统据此取回对应原文。K 控制交给后续阶段的候选数量。K 太小可能漏掉必要证据，K 太大则容易引入无关内容，并消耗更多上下文空间。
4. 上下文增强。把检索到的原文与出处、用户问题和作答要求一起组织成提示词。向量用于定位片段，生成模型读取的是取回来的原文。这里的「增强」发生在模型输入中，模型参数保持固定。
5. 模型生成。大语言模型根据问题和给定的资料生成自然语言答案，并按作答要求标注出处或说明证据不足。候选片段的主题相似度只决定初步排序，答案能否得到支持还取决于片段是否包含必要事实及其适用条件。

## 2. Advanced RAG {#advanced-rag}

Advanced RAG 在 Naive RAG 的基础上，对检索前、检索中和检索后分别进行优化，以提高检索的准确性、召回率和上下文质量。用户问题依次经过查询准备、候选召回和上下文筛选，再交给 LLM 生成回答。[检索增强生成综述](https://arxiv.org/html/2312.10997v5)

<figure class="rag-flow" aria-label="Advanced RAG 流程">
  <ol class="rag-flow-steps" role="list">
    <li class="rag-flow-node">User Query</li>
    <li class="rag-flow-node rag-flow-stage rag-flow-stage-pre">
      <a class="rag-flow-stage-title" href="#pre-retrieval">Pre-Retrieval</a>
      <span class="rag-flow-summary">检索前优化 · 优化查询表达</span>
      <ul class="rag-flow-techniques" role="list">
        <li>Query Rewrite</li>
        <li>Query Decomposition</li>
        <li>Multi-Query Retrieval</li>
        <li>Query Expansion</li>
        <li>HyDE</li>
        <li>Step-back Prompting</li>
        <li>Query Routing</li>
      </ul>
    </li>
    <li class="rag-flow-node rag-flow-stage rag-flow-stage-retrieval">
      <a class="rag-flow-stage-title" href="#retrieval">Retrieval</a>
      <span class="rag-flow-summary">检索中优化 · 提高证据召回质量</span>
      <ul class="rag-flow-techniques" role="list">
        <li>Sparse Retrieval</li>
        <li>Dense Retrieval</li>
        <li>Hybrid Retrieval</li>
        <li>RRF</li>
        <li>Parent-Child Retrieval</li>
        <li>RAPTOR</li>
        <li>GraphRAG</li>
        <li>Metadata Filtering</li>
      </ul>
    </li>
    <li class="rag-flow-node rag-flow-stage rag-flow-stage-post">
      <a class="rag-flow-stage-title" href="#post-retrieval">Post-Retrieval</a>
      <span class="rag-flow-summary">检索后优化 · 提高上下文质量</span>
      <ul class="rag-flow-techniques" role="list">
        <li>Reranking</li>
        <li>MMR</li>
        <li>Deduplication</li>
        <li>Context Compression</li>
        <li>Context Reordering</li>
        <li>Retrieval Evaluation</li>
      </ul>
    </li>
    <li class="rag-flow-node rag-flow-generation">
      <span class="rag-flow-stage-title">LLM Generation</span>
      <span class="rag-flow-summary">根据上下文生成回答</span>
    </li>
  </ol>
</figure>

### 2.1 检索前优化（Pre-Retrieval） {#pre-retrieval}
检索前优化解决「拿什么去搜」。用户的问题可能省略对话中提过的对象，也可能把几个信息需求合在一句话里。系统先补齐指代、拆开子问题或换一种表达，把用户意图转化为更容易匹配到相关资料的查询。

| 技术 | 核心思想 |
| --- | --- |
| <h4 id="查询改写-query-rewrite">查询改写（Query Rewrite）</h4> | 把原问题和必要的对话历史交给改写器，生成一条可以独立检索的查询。比如上一轮在聊「东区图书馆」，用户接着问「那周日几点关？」，改写结果就是「东区图书馆周日闭馆时间」。改写主要补齐检索器看不到的指代和上下文，同时保留用户已经给出的日期、对象等条件。地点还没说清时，应保留这种不确定性，避免擅自指定校区。 |
| <h4 id="查询分解-query-decomposition">查询分解（Query Decomposition）</h4> | 把一个答案需要的几类证据拆成各自能检索的子问题。例如「东区图书馆周日几点关，我当天还能办理校友证吗？」需要查「周日闭馆时间」以及「校友证办理窗口周日是否开放」。两条规则可能来自不同通知，分别检索更容易覆盖完整。若某个子问题依赖上一步的结果，例如先确定负责办理的部门，再查部门值班时间，就按这个依赖顺序查。 |
| <h4 id="多查询检索-multi-query-retrieval">多查询检索（Multi-Query Retrieval）</h4> | 围绕同一个信息需求生成多种完整表述，例如分别查「东区图书馆周日闭馆时间」「东区馆星期日开放时段」「东区馆星期天开放到几点」。每条查询各自召回一批候选，再合并和去重。这样做能在一种说法与原文措辞差距较大时，让另外几种说法补回候选。查询分解查的是回答所需的不同事实，多查询检索查的是同一事实的不同表达。 |
| <h4 id="查询扩展-query-expansion">查询扩展（Query Expansion）</h4> | 保留原查询的对象和条件，再补一组有助于匹配的词。比如「校友证办理」可以补上知识库常用的「校友入馆申请」「校友访客登记」。对于关键词检索，这能覆盖馆方公告中不同的叫法。一条扩展查询即可利用这些额外词汇，多查询检索则通常让不同表述各自发起检索。扩展词太宽会带来噪声，例如加入「证件」可能召回大量校园卡补办公告。 |
| <h4 id="假设文档嵌入-hyde">假设文档嵌入（HyDE）</h4> | 先让 LLM 写一段可能出现在资料里的文字，再用这段文字的向量去匹配真实文档。比如对「考试周能晚点走吗？」生成包含「考试期间开放时间」「闭馆安排」「延时开放」等表述的假设公告。短问题只有少量线索，假设公告能提供更接近真实文档的语义特征。假设内容可能写错日期或时间，生成回答时应以实际检索到的文档为证据。[HyDE 原论文](https://aclanthology.org/2023.acl-long.99/) |
| <h4 id="退一步提示-step-back-prompting">退一步提示（Step-back Prompting）</h4> | 先把具体问题抽象一层，找出回答它需要的通用规则，再用这些规则回到原问题。例如「我有校友证，能在元旦晚上八点进入东区馆吗？」可以先问「节假日入馆由哪些规则决定？」这能提示系统补查开放时间和访客资格，再结合当天公告确认具体条件。抽象后的查询提供规则线索，原问题里的元旦、东区馆和晚上八点仍是作答时要核对的条件。[Step-back Prompting 原论文](https://deepmind.google/research/publications/50274/) |
| <h4 id="查询路由-query-routing">查询路由（Query Routing）</h4> | 在真正搜索之前，先判断问题应该交给哪个知识源或检索器。比如「元旦几点关」可以查开放公告，「我的校友证有效吗」应查询个人证件记录，「怎么申请校友证」可以查办事指南。系统可以用规则、分类器或 LLM 选择一个或多个目标。路由缩小了搜索范围，也让不同类型的问题能用上合适的数据源。 |

### 2.2 检索中优化（Retrieval） {#retrieval}
检索中优化解决「怎样把证据找齐」。查询准备好之后，检索器要从知识库中召回能回答问题的候选片段。关键词检索能抓住编号和术语，向量检索能匹配意思相近的不同表述。两路检索可以互补，索引结构也决定了能否同时找到具体段落及其上下文。

| 技术 | 核心思想 |
| --- | --- |
| <h4 id="稀疏检索-sparse-retrieval">稀疏检索（Sparse Retrieval）</h4> | 把文档拆成词项，建立从词项到文档的索引。查询时，BM25 等方法根据查询词是否出现、词有多罕见、在文档中出现多少次等信号打分。因此，「公告 LIB-2026-017」这样的编号一旦精确命中，通常就是很强的线索。如果用户写「延长开放」，文档只写「推迟闭馆」，词项重合较少，结果就可能排得靠后。 |
| <h4 id="稠密检索-dense-retrieval">稠密检索（Dense Retrieval）</h4> | 建库时用嵌入模型把每个文档片段编码成向量。查询时把问题也编码到同一个向量空间，用余弦相似度或点积等方式寻找邻近片段。例如「考试周能晚点走吗」有机会匹配「期末期间推迟闭馆」，即使两个句子的用词不同。语义相近也可能让不同年份、不同校区的公告一起被召回，具体适用条件还要结合元数据或原文判断。 |
| <h4 id="混合检索-hybrid-retrieval">混合检索（Hybrid Retrieval）</h4> | 用同一查询分别跑稀疏检索和稠密检索，再把两路结果合成一个候选集。例如查询「LIB-2026-017 的考试周延时安排」时，稀疏检索容易命中公告编号，稠密检索还可能找到用不同措辞发布的配套通知。两路结果的分数通常来自不同计算方式，融合时可以先统一分数尺度，也可以直接使用各路的名次。 |
| <h4 id="倒数排名融合-reciprocal-rank-fusion-rrf">倒数排名融合（Reciprocal Rank Fusion，RRF）</h4> | RRF 给每条文档在各路结果中的名次记分。某文档在一路排第 `r` 名，就贡献 `1 / (k + r)`，其中 `k` 是平滑常数，最终把各路贡献相加。比如 `k = 60` 时，一份公告在两路都排第 3，得分为 `2 / 63`。另一份只在一路排第 1，得分为 `1 / 61`。前者会排在前面，因为两路都给了它较高的名次。RRF 只需要各路排名，可以直接合并 BM25 和向量检索结果。[RRF 原论文](https://cormack.uwaterloo.ca/cormack/cormacksigir09-rrf.pdf) |
| <h4 id="父子文档检索-parent-child-retrieval">父子文档检索（Parent-Child Retrieval）</h4> | 索引时把一个章节或小节保留为父片段，并进一步切成多个子片段。查询先匹配内容更集中的子片段，命中后回到父片段读取更完整的上下文。例如命中「周日 18:00 闭馆」这句话时，父片段还可以提供「仅适用于东区馆」和「法定节假日另行公告」。小片段方便精确定位，较大的父片段保留相邻的条件和例外。 |
| <h4 id="层次化检索-raptor">层次化检索（RAPTOR）</h4> | 先将原文片段向量化，把内容相关的片段聚成组，为每组生成摘要。再把这些摘要作为新的节点继续聚类和摘要，逐层构成检索树。查询可以命中具体条款，也可以命中概括多个片段的摘要。比如「这个学期有哪些开放时间调整」适合找概括性节点，而「元旦几点关」更需要查到具体公告。父子文档检索回到切分前的原文段落，RAPTOR 的上层节点则是多个相关片段生成的摘要。[RAPTOR 原论文](https://arxiv.org/abs/2401.18059) |
| <h4 id="图检索增强-graphrag">图检索增强（GraphRAG）</h4> | 索引时从文档中提取实体及其关系，例如「东区馆由某部门管理」「该部门发布某条通知」。基于图的检索可以从一个实体沿关系找到关联实体和对应资料，帮助跨文档组合线索。GraphRAG 原论文还把关系紧密的实体分成社区并生成社区摘要，用它们回答涉及整个资料库的概括性问题。图中提取的关系提供检索线索，具体事实仍可回到来源核对。[GraphRAG 原论文](https://arxiv.org/abs/2404.16130) |
| <h4 id="元数据过滤-metadata-filtering">元数据过滤（Metadata Filtering）</h4> | 给文档片段附上校区、文档类型、生效日期等字段。用户明确问「东区馆今年元旦」时，可以用已知条件缩小候选范围，再在范围内按相关性检索。这能避免一条语义很相近的西区馆公告或旧公告混入结果。过滤依赖字段准确完整，如果校区尚不明确，过早设置硬条件可能漏掉证据。 |

### 2.3 检索后优化（Post-Retrieval） {#post-retrieval}
检索后优化解决「把哪些证据交给模型」。初步召回的候选可能重复，有的只是主题相近，有的才直接回答问题。系统在上下文窗口的预算内对候选进一步排序、去重和压缩，优先保留能支持答案的片段。评估发现证据不足时，可以触发重新检索。

| 技术 | 核心思想 |
| --- | --- |
| <h4 id="重排序-reranking">重排序（Reranking）</h4> | 初检先从大规模知识库中快速找一批候选。重排序只处理这批候选，可以用交叉编码器把问题和每个片段一起读入模型，逐条重新打分。例如两份公告都谈「周末开放」，但只有一份写了东区馆周日的闭馆时间，重排时应优先保留直接回答问题的片段。重排可以把排位靠后的证据提上来，初检漏掉的文档则需要重新召回。 |
| <h4 id="最大边际相关性-maximal-marginal-relevance-mmr">最大边际相关性（Maximal Marginal Relevance，MMR）</h4> | 每次选一个片段时，同时看它和问题有多相关，以及它和已选片段有多相似。假设第一条证据已经给出闭馆时间，下一条可以优先选对问题同样有用的「校友证办理时段」，而近似转载的闭馆公告会因为重复度高而被降分。权重决定系统在相关性与信息覆盖之间如何取舍。[MMR 原论文](https://doi.org/10.1145/290941.291025) |
| <h4 id="去重-deduplication">去重（Deduplication）</h4> | 识别同一内容的多份副本，通常只保留一份。例如一条通知同时被图书馆网站和院系网站转载，可以按内容指纹或文本相似度识别重复，优先保留原始出处。这里的去重会移除重复片段，MMR 则在选取多条相关证据时降低内容重叠的候选得分。两条公告即使文字相似，只要适用日期或校区不同，就应保留这部分差异。 |
| <h4 id="上下文压缩-context-compression">上下文压缩（Context Compression）</h4> | 围绕当前问题，从候选片段中提取关键原句，或把长段内容压缩成简短摘要。比如一份包含入馆、借阅和活动安排的长公告，对于闭馆时间问题，只需要保留开放时间、适用校区和节假日例外。压缩节省的是单个片段内部的空间，去重节省的是多个副本占用的空间。压缩时要特别保留数字、限制条件和出处，生成的摘要也应能回查原文。 |
| <h4 id="上下文重排-context-reordering">上下文重排（Context Reordering）</h4> | 选定证据后，再决定它们在模型输入中的摆放顺序。例如把直接给出元旦闭馆时间的通知与它的适用条件放在一起，再附上日常开放规则作为背景。重排序处理的是候选的相关性名次，上下文重排处理的是已选内容的阅读次序。位置可能影响模型使用证据的效果，长上下文实验曾观察到模型更难利用位于中间的信息。[Lost in the Middle](https://aclanthology.org/2024.tacl-1.9/) |
| <h4 id="检索评估-retrieval-evaluation">检索评估（Retrieval Evaluation）</h4> | 在生成前检查现有证据能否支持完整回答。比如用户同时问闭馆时间和校友证窗口是否开放，结果里即使有多条相关公告，只找到闭馆时间仍然缺了一半证据。系统可以根据缺口补查窗口的公告，发现新旧规定冲突时则核对发布来源和生效日期。离线评估时，还可以在标有相关证据的题集上看 Recall@K，也就是前 K 条结果找回了多少比例的已标注证据。 |

## 3. Agentic RAG

Agentic RAG 将 RAG 与 Agent 相结合，把检索变成 Agent 可以选择和执行的动作。

<p class="rag-agentic-key">Agent 根据当前任务状态和已有证据决定下一步，将检索转化为动态的序列决策过程。</p>

### 3.1 Agent 可以决定什么
- **When to Retrieve**：什么时候需要检索。
- **What to Retrieve**：需要检索什么知识。
- **Where to Retrieve**：从哪个知识库或数据源检索。
- **How to Retrieve**：使用哪种检索算法或策略。
- **Whether to Retrieve Again**：当前知识是否充分，是否需要继续检索。
- **When to Stop**：什么时候结束检索并生成最终回答。

### 3.2 Agentic RAG 在 Harness 中的实现
Harness 将不同的检索能力封装成工具，并通过函数调用（Function Calling）提供给 LLM。

```python:no-line-numbers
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
