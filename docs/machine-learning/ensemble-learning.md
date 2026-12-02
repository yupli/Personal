---
pageClass: ml-notes
---

<script setup>
import page1 from './resources/boosting-original/01.png'
import page2 from './resources/boosting-original/02.png'
import page3 from './resources/boosting-original/03.png'
import page4 from './resources/boosting-original/04.png'
import page5 from './resources/boosting-original/05.png'
import page6 from './resources/boosting-original/06.png'
import page7 from './resources/boosting-original/07.png'
import page8 from './resources/boosting-original/08.png'
import page9 from './resources/boosting-original/09.png'

const originalPages = [
  { src: page1, width: 1838, height: 2392, alt: '前向分步加法模型，以及 AdaBoost 和 Gradient Boosting 的并排迭代流程', id: 'boosting-example' },
  { src: page2, width: 1878, height: 9138, alt: 'AdaBoost 的初始化、前两轮训练与样本权重变化', id: 'adaboost-example' },
  { src: page3, width: 1646, height: 988, alt: 'AdaBoost 第三轮及后续迭代与最终加权投票' },
  { src: page4, width: 1870, height: 2188, alt: 'Gradient Boosting 回归算例、平方损失与初始预测', id: 'gradient-boosting-example' },
  { src: page5, width: 1728, height: 2698, alt: '梯度提升第一轮计算负梯度、构造训练数据并拟合回归树' },
  { src: page6, width: 1710, height: 1060, alt: '第一棵回归树的叶子输出及第一轮预测结果' },
  { src: page7, width: 1683, height: 435, alt: '梯度提升第二轮用当前集成重新计算负梯度' },
  { src: page8, width: 1846, height: 746, alt: '梯度提升第二轮更新集成及四个样本的预测值' },
  { src: page9, width: 1492, height: 1183, alt: '梯度提升第三轮及后续迭代' },
]
</script>

# 第二章 集成学习

## 第一节 个体集成 {#individual-learners-and-ensembles}

### 1. 集成学习的结构

**集成学习**（ensemble learning）先训练一组**个体学习器**，再按一定策略合并它们的预测。个体学习器是用学习算法训练得到的模型，例如一棵决策树或一个支持向量机（SVM）。分类可用投票，回归可对预测取平均，也可以为各学习器设置不同权重。

- **同质集成**中的个体由同一种算法训练，例如集成多棵决策树。此时，个体学习器也称为**基学习器**。
- **异质集成**中的个体由不同算法训练，例如把决策树和支持向量机的预测结合起来。

### 2. 个体学习器要「好而不同」

集成多个学习器，常能获得比单个学习器更好的泛化性能。要让集成有效，个体学习器既要有一定的**准确性**，也要有**多样性**。例如，几棵决策树若总在同一批样本上出错，投票很难纠正这些错误。如果它们经常错在不同样本上，其他树的正确预测就有机会纠正个别树的错误。

### 3. 串行生成与并行生成

- **串行生成**。个体学习器之间有较强依赖，后续学习器的训练取决于前面学习器的结果，必须按顺序训练。代表方法是 **Boosting**。例如，后续模型可以重点学习前面模型预测较差的样本。
- **并行生成**。训练一个个体学习器时，无需等待其他学习器的训练结果，因此可以同时训练多个学习器。代表方法是 **Bagging** 和**随机森林**。

## 第二节 Boosting {#boosting}

**Boosting** 串行训练基学习器。先用初始训练集训练第一个学习器，再根据已有模型的表现，决定下一轮需要重点修正什么。重复至预设的轮数 $T$，最后把各轮预测加权组合。常见方法的区别在于，每一轮怎样确定修正方向。

<figure class="boosting-map">
  <div class="boosting-map__root"><strong>Boosting</strong></div>
  <ul class="boosting-map__branches">
    <li>
      <div class="boosting-map__node">
        <strong>AdaBoost</strong>
        <small>调整样本权重</small>
      </div>
      <ul class="boosting-map__children">
        <li><strong>AdaBoost.M1</strong> <small>分类</small></li>
        <li><strong>AdaBoost.R2</strong> <small>回归</small></li>
      </ul>
    </li>
    <li>
      <div class="boosting-map__node">
        <strong>Gradient Boosting</strong>
        <small>按损失的负梯度逐轮修正</small>
      </div>
      <ul class="boosting-map__children">
        <li>
          <strong>GBDT</strong> <small>以决策树为基学习器</small>
          <ul class="boosting-map__children">
            <li id="xgboost">XGBoost</li>
            <li id="lightgbm">LightGBM</li>
            <li>CatBoost</li>
          </ul>
        </li>
      </ul>
    </li>
  </ul>
  <figcaption>图 1　Boosting 的两种思路与代表方法</figcaption>
</figure>

<div class="boosting-original" aria-label="AdaBoost 与 Gradient Boosting 原版讲解">
  <a v-for="page in originalPages" :key="page.src" :id="page.id" :href="page.src" target="_blank" rel="noopener" :aria-label="page.alt + '，打开原图'">
    <img :src="page.src" :width="page.width" :height="page.height" :alt="page.alt" loading="lazy" decoding="async">
  </a>
</div>
