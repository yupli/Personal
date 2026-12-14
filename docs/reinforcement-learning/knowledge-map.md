---
outline: [2, 3]
---

# 强化学习知识地图

从同一个问题出发：**智能体怎样利用现在的决策，换来更好的长期回报？** 第 1–3 课定义问题，第 4 课用已知模型做规划，第 5 课起改用经验学习。这张图可在开课前顺读，也可在学完一类算法后回来定位。

<div class="rl-map">
<section class="rl-map-node rl-map-foundation">

## 基础 · 先定义什么是好决策

- **第 1 课 · 描述问题。** 用 MDP 定义状态、动作、转移、奖励与折扣，再用策略描述怎样选动作。 [基本概念](basic-concepts.md)
- **第 2 课 · 评价策略。** 固定策略，问「照这个策略行动，预期能得到多少回报？」贝尔曼期望方程把长期回报拆成即时奖励和下一步价值。 [贝尔曼公式](bellman-equation.md)
- **第 3 课 · 定义最优。** 把「照给定策略行动」推进到「每个状态都选价值最高的动作」，得到贝尔曼最优方程。 [贝尔曼最优公式](bellman-optimality.md)

</section>
<section class="rl-map-node rl-map-planning">

## Model-based · 有模型，用它规划

**第 4 课 · 环境模型已知。** 能用转移和奖励规律算出一步更新里的期望，就能直接进行贝尔曼更新。

- **策略迭代**交替做策略评估和贪心改进。
- **值迭代**反复做贝尔曼最优更新，得到价值后再提取贪心策略。

[值迭代与策略迭代](value-policy-iteration.md)

</section>
<section class="rl-map-node rl-map-learning">

## Model-free · 没有模型，从经验学

从第 5 课起，训练直接使用观测到的状态、动作、奖励和下一状态。接下来的分支按**学习什么**来读。价值方法用价值来选动作，策略梯度直接更新策略，Actor–Critic 把两条路线接在一起。

<div class="rl-map-branch">

### 价值方法 · 先估计，再据此选动作

- **MC 与 TD 解决同一个估值问题。** 第 5 课的 Monte Carlo（MC）用回合结束后观测到的回报。第 6 课的随机近似解释了如何用样本逐步更新估计。第 7 课的 Temporal Difference（TD）用即时奖励和下一状态的估计构造目标，交互一步即可更新。 [蒙特卡洛](monte-carlo.md) · [随机近似](stochastic-approximation.md) · [时序差分](temporal-difference.md)
- **Sarsa 和 Q-learning 用不同的下一步目标做控制。** Sarsa 使用行为策略实际选出的下一动作。Q-learning 用下一状态的最大动作价值，学习的目标可以是贪心策略，采样时仍可探索。 [时序差分](temporal-difference.md)
- **表格放不下时，用函数近似。** 第 8 课用共享参数表示价值，大状态空间下无需逐项存表。DQN 把 Q-learning 扩展到神经网络，并用目标网络稳定训练目标、用经验回放组织训练样本。 [价值函数近似](value-function-approximation.md)

</div>
<div class="rl-map-branch">

### 策略梯度 · 直接学习策略

**第 9 课。** 把策略写成带参数的函数，先定义要最大化的性能指标，再沿梯度改进策略。REINFORCE 用实际采样回报给策略梯度加权。这里的 MC 回报为策略更新提供信号。 [策略梯度方法](policy-gradient.md)

</div>
<div class="rl-map-branch">

### Actor–Critic · 用价值估计指导策略更新

**第 10 课。** Actor 负责选择动作和改进策略，Critic 负责估计价值。从 QAC 和一步 A2C 出发，先学习优势估计和行为策略与目标策略的区别，再沿两条路线深入：用 GAE 和 PPO 改进随机策略，用 DDPG、TD3 和 SAC 在连续动作任务中复用经验。 [Actor–Critic 方法](actor-critic.md#actor-critic-roadmap)

</div>
</section>
</div>

## 三个问题，定位一个算法

1. **更新是否使用环境模型？** 第 4 课用已知模型计算期望，第 5–10 课的算法从经验学习。
2. **学到的东西是什么？** 动作价值可用于选动作，参数化策略可直接给出动作或动作分布，Actor–Critic 同时学习两者所需的表示。
3. **谁采样，谁被学习？** On-policy 使用正在评价或改进的策略采集数据。Off-policy 允许行为策略与目标策略不同。这个问题和 model-based / model-free 是两条独立的分类轴。Sarsa 与 Q-learning 都是 model-free，正好可以用来对照。
