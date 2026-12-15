export type Question={id:string;title:string;type:string;required:boolean;options:string[]};
export type Survey={slug:string;name:string;title:string;intro:string;questions:Question[]};
export const surveys:Survey[]=[
  {
    "slug": "web3",
    "name": "Web3",
    "title": "2026年行研支持反馈（Web3）",
    "intro": "各位好～今年行研陪着 Web3 业务一起跑了 8 期调研：从新兴市场资产扫描开始，摸了摸家办和高净值人群这些资金方，又看了销售渠道、分国家的 2C 运营、越南黄金用户和 Bitget 的出入金玩法，最后落到了钱包的 2027 年规划。想占用你 1 分钟聊聊感受，帮我们明年做得更好，谢谢！",
    "questions": [
      {
        "id": "q1",
        "title": "今年行研的支持，整体感觉怎么样？",
        "type": "single",
        "required": true,
        "options": [
          "非常满意",
          "满意",
          "一般",
          "不太满意"
        ]
      },
      {
        "id": "q2",
        "title": "这些支持对业务决策和落地起了多大作用？",
        "type": "single",
        "required": true,
        "options": [
          "直接影响了关键决策",
          "有较好参考价值",
          "有一些帮助",
          "帮助有限"
        ]
      },
      {
        "id": "q3",
        "title": "今年的调研里，哪些印象比较深、或者觉得挺有用？",
        "type": "multiple",
        "required": true,
        "options": [
          "新兴市场资产扫描（股票资产）",
          "资金侧调研（家办）",
          "资金侧调研（高净值人群）",
          "Web3 销售渠道调研",
          "分国家 2C 运营专题调研",
          "越南黄金用户调研",
          "Bitget 出入金模式与渠道调研",
          "Web3 钱包 2027 年规划调研"
        ]
      },
      {
        "id": "q4",
        "title": "明年最希望我们在哪方面加强？",
        "type": "multiple",
        "required": true,
        "options": [
          "响应更快",
          "结论更明确，更能直接落地",
          "更贴近一线业务数据",
          "主动提供前瞻判断",
          "研究更有深度",
          "其他"
        ]
      },
      {
        "id": "q5",
        "title": "近期有什么想让行研帮忙看一看的，随手写一句就好～",
        "type": "text",
        "required": false,
        "options": []
      }
    ]
  },
  {
    "slug": "minigames",
    "name": "小游戏",
    "title": "2026年行研支持反馈（小游戏）",
    "intro": "各位好～今年行研陪着小游戏业务一起做了 4 份调研：围绕 WhileFun 看了小游戏市场、东南亚市场和 GTM 策略，研究了Rezona、Loopit、TapTap等公司，还顺带摸了摸 AI 短剧市场。想占用你 1 分钟聊聊感受，帮我们明年做得更好，谢谢！",
    "questions": [
      {
        "id": "q1",
        "title": "今年行研的支持，整体感觉怎么样？",
        "type": "single",
        "required": true,
        "options": [
          "非常满意",
          "满意",
          "一般",
          "不太满意"
        ]
      },
      {
        "id": "q2",
        "title": "这些支持对业务决策和落地起了多大作用？",
        "type": "single",
        "required": true,
        "options": [
          "直接影响了关键决策",
          "有较好参考价值",
          "有一些帮助",
          "帮助有限"
        ]
      },
      {
        "id": "q3",
        "title": "今年的调研里，哪些印象比较深、或者觉得挺有用？",
        "type": "multiple",
        "required": true,
        "options": [
          "WhileFun 东南亚市场和 GTM 策略调研",
          "Rezona 公司调研",
          "Loopit公司调研",
          "TapTap公司调研",
          "AI 短剧市场研究",
          "WhileFun 小游戏市场调研"
        ]
      },
      {
        "id": "q4",
        "title": "明年最希望我们在哪方面加强？",
        "type": "multiple",
        "required": true,
        "options": [
          "响应更快",
          "结论更明确，更能直接落地",
          "更贴近一线业务数据",
          "主动提供前瞻判断",
          "研究更有深度",
          "其他"
        ]
      },
      {
        "id": "q5",
        "title": "近期有什么想让行研帮忙看一看的，随手写一句就好～",
        "type": "text",
        "required": false,
        "options": []
      }
    ]
  },
  {
    "slug": "ai-hardware",
    "name": "AI硬件",
    "title": "2026年行研支持反馈（AI硬件）",
    "intro": "各位好～今年行研陪着 AI 硬件业务一起跑了 10 期调研：从 Rokid、XREAL 的 ToB 打法和医疗可穿戴开始，围绕 AI 眼镜做了产品梳理、销售渠道、2B 场景和场景数据，还做了两轮消费者调研（包括马来西亚）。之后又看了电子宠物和 AI Agent 硬件，最后做了一次 2026 年 AI 硬件赛道的全景扫描。想占用你 1 分钟聊聊感受，帮我们明年做得更好，谢谢！",
    "questions": [
      {
        "id": "q1",
        "title": "今年行研的支持，整体感觉怎么样？",
        "type": "single",
        "required": true,
        "options": [
          "非常满意",
          "满意",
          "一般",
          "不太满意"
        ]
      },
      {
        "id": "q2",
        "title": "这些支持对业务决策和落地起了多大作用？",
        "type": "single",
        "required": true,
        "options": [
          "直接影响了关键决策",
          "有较好参考价值",
          "有一些帮助",
          "帮助有限"
        ]
      },
      {
        "id": "q3",
        "title": "今年的调研里，哪些印象比较深、或者觉得挺有用？",
        "type": "multiple",
        "required": true,
        "options": [
          "AI 眼镜整机 ToB 业务打法（Rokid & XREAL）",
          "医疗可穿戴设备行业探索",
          "AI 眼镜销售与渠道策略",
          "AI 眼镜 2B 调研",
          "全球 AI 眼镜产品梳理",
          "AI 眼镜消费者调研分析",
          "AI 眼镜马来西亚消费者调研",
          "千问大模型 AI 眼镜场景数据调研",
          "电子宠物 / AI Agent 硬件调研",
          "2026 年 AI 硬件赛道全景扫描"
        ]
      },
      {
        "id": "q4",
        "title": "明年最希望我们在哪方面加强？",
        "type": "multiple",
        "required": true,
        "options": [
          "响应更快",
          "结论更明确，更能直接落地",
          "更贴近一线业务数据",
          "主动提供前瞻判断",
          "研究更有深度",
          "其他"
        ]
      },
      {
        "id": "q5",
        "title": "近期有什么想让行研帮忙看一看的，随手写一句就好～",
        "type": "text",
        "required": false,
        "options": []
      }
    ]
  }
];
export const findSurvey=(slug:string)=>surveys.find(s=>s.slug===slug);

export function normalizeReferenceValue(value:string):string {return value==="有重要参考价值"?"有较好参考价值":value;}
