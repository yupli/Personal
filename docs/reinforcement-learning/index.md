<script setup>
import LessonCatalog from '../.vitepress/theme/components/LessonCatalog.vue'
</script>

# 强化学习

本系列笔记基于《强化学习的数学原理》课程整理而成。

[跳到课程列表](#目录) · [附录](appendix.md)

## Outline

[阅读总览课 · 强化学习知识地图](knowledge-map.md)

![强化学习课程路线图：从贝尔曼方程与最优方程出发，衔接值迭代与策略迭代、蒙特卡洛、随机近似和时序差分，再到价值函数近似、策略梯度及 Actor–Critic。](./resources/course-outline.png)

## 目录

第 1–3 课介绍基本概念与贝尔曼方程。第 4 课在环境模型已知时，用值迭代和策略迭代求解 MDP。从第 5 课开始，课程转入 model-free 方法，在模型未知时从采样经验学习。

<LessonCatalog />
