#!/usr/bin/env node
/**
 * 每日中医祝由养生建议
 * 根据今日日期、节气提供对应养生方法
 */

const fs = require('fs');
const path = require('path');

// 二十四节气信息
const solarTerms = {
  '立春': { date: '2月3-5日', yang sheng: '升阳护肝', zhuyou: '疏肝理气' },
  '雨水': { date: '2月18-20日', yang sheng: '健脾祛湿', zhuyou: '调和脾胃' },
  '惊蛰': { date: '3月5-7日', yang sheng: '滋阴润肺', zhuyou: '开郁化痰' },
  '春分': { date: '3月20-22日', yang sheng: '平衡阴阳', zhuyou: '调和气血' },
  '清明': { date: '4月4-6日', yang sheng: '清肝明目', zhuyou: '疏肝清郁' },
  '谷雨': { date: '4月19-21日', yang sheng: '祛湿健脾', zhuyou: '健脾化湿' },
  '立夏': { date: '5月5-7日', yang sheng: '养心降火', zhuyou: '清心安神' },
  '小满': { date: '5月20-22日', yang sheng: '健脾祛湿', zhuyou: '化湿和胃' },
  '芒种': { date: '6月5-7日', yang sheng: '清热祛湿', zhuyou: '清暑化湿' },
  '夏至': { date: '6月21-22日', yang sheng: '养阴清热', zhuyou: '滋阴降火' },
  '小暑': { date: '7月6-8日', yang sheng: '清热消暑', zhuyou: '清心解暑' },
  '大暑': { date: '7月22-24日', yang sheng: '清热祛湿', zhuyou: '健脾化暑' },
  '立秋': { date: '8月7-9日', yang sheng: '润肺滋阴', zhuyou: '润肺生津' },
  '处暑': { date: '8月22-24日', yang sheng: '滋阴润燥', zhuyou: '养阴清肺' },
  '白露': { date: '9月7-9日', yang sheng: '润肺生津', zhuyou: '润燥清肺' },
  '秋分': { date: '9月22-24日', yang sheng: '滋阴润肺', zhuyou: '调和阴阳' },
  '寒露': { date: '10月8-9日', yang sheng: '润肺滋阴', zhuyou: '养阴润燥' },
  '霜降': { date: '10月23-24日', yang sheng: '润肺健脾', zhuyou: '健脾润燥' },
  '立冬': { date: '11月7-8日', yang sheng: '补肾养藏', zhuyou: '温肾藏精' },
  '小雪': { date: '11月22-23日', yang sheng: '温阳补肾', zhuyou: '补肾益气' },
  '大雪': { date: '12月6-8日', yang sheng: '温补阳气', zhuyou: '温阳散寒' },
  '冬至': { date: '12月21-23日', yang sheng: '养阴藏阳', zhuyou: '养阴培元' },
  '小寒': { date: '1月5-7日', yang sheng: '温阳散寒', zhuyou: '温补阳气' },
  '大寒': { date: '1月20-21日', yang sheng: '藏阳养阴', zhuyou: '固藏精气' }
};

// 祝由常用方法库
const zhuYouMethods = {
  '疏肝理气': {
    method: '面向东方站立，默念："东方青龙，甲乙疏肝，郁气自散，气血和平"三遍，双手从腋下向下推按五次。',
    note: '适合春季情绪抑郁、胸闷不舒者日常练习。'
  },
  '清心安神': {
    method: '端坐静心，默念："南方朱雀，丙丁清心，心火自降，神安气平"三遍，右手掌心轻膻中穴三分钟。',
    note: '适合夏季心烦失眠、口干舌燥者。'
  },
  '健脾化湿': {
    method: '饭后摩腹，默念："中央戊己，脾胃调和，湿浊自化，纳食安康"三遍，顺时针摩腹三十六圈。',
    note: '适合长夏脾虚湿盛，消化不良者。'
  },
  '润肺生津': {
    method: '晨起深呼吸，默念："西方白虎，庚辛润肺，津液自生，呼吸道通"九遍，配合深呼吸九次。',
    note: '适合秋季肺燥咳嗽，口干咽燥者。'
  },
  '温肾藏精': {
    method: '晚上睡前，默念："北方玄武，壬癸藏精，肾气充足，精神内守"三遍，双手搓热按摩腰部肾区。',
    note: '冬季养生最佳，适合肾虚畏寒，腰膝酸软者。'
  }
  // 更多方法可以扩展
};

// 中医名家数据库
const famousDoctors = {
  '李时珍': {
    dynasty: '明代',
    work: ['《本草纲目》', '《濒湖脉学》', '《奇经八脉考》'],
    contribution: '整理明代以前本草学成就，创立本草分类新体系，对中医药学发展贡献巨大。',
    quote: '药补不如食补，食补不如神补。'
  },
  '张仲景': {
    dynasty: '东汉',
    work: ['《伤寒杂病论》', '《金匮要略》'],
    contribution: '确立了辨证论治原则，是中医临床医学的奠基人，被尊为"医圣"。',
    quote: '上医医未病之病，中医医欲病之病，下医医已病之病。'
  },
  '孙思邈': {
    dynasty: '唐代',
    work: ['《千金要方》',《千金翼方》'],
    contribution: '系统总结唐代以前医学成就，重视医德，完整论述医德规范，首创复方。',
    quote: '人命至重，有贵千金，一方济之，德逾于此。'
  },
  '扁鹊': {
    dynasty: '春秋战国',
    work: ['《难经》'],
    contribution: '奠定中医脉诊法，开创四诊合参先河，被尊为医学祖师。',
    quote: '疾在腠理，汤熨之所及也；在肌肤，针石之所及也。'
  },
  '华佗': {
    dynasty: '东汉',
    work: ['麻沸散（世界最早麻醉剂）', '五禽戏'],
    contribution: '发明全身麻醉术"麻沸散"，开创体育疗法"五禽戏"，精通内妇儿各科。',
    quote: '人体欲得劳动，但不当使极尔，动摇则谷气得消，血脉流通，病不得生。'
  },
  '叶天士': {
    dynasty: '清代',
    work: ['《温热论》'],
    contribution: '创立温病学派，提出卫气营血辨证体系，对温病学发展贡献重大。',
    quote: '温邪上受，首先犯肺，逆传心包。'
  },
  '吴鞠通': {
    dynasty: '清代',
    work: ['《温病条辨》'],
    contribution: '完善温病三焦辨证体系，整理丰富温病治疗方剂，影响深远。',
    quote: '治外感如将，兵贵神速，机不可失，猎不治，乱之既成，其祸不可救矣。'
  }
};

// 获取当前节气（简化版，实际可根据日期计算）
function getCurrentSolarTerm(date) {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  
  // 简化判断，实际项目用万年历库精确计算
  if (month === 3 && day <= 5) return '惊蛰';
  if (month === 3 && day >= 6 && day <= 20) return '春分';
  if (month === 3 && day > 20) return '清明';
  if (month === 4) return day <= 4 ? '清明' : day <= 19 ? '谷雨' : '立夏';
  // 春季现在是3月底，返回春分/清明
  return '春分';
}

// 生成今日养生建议
function generateDailyHealth() {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth() + 1;
  const day = today.getDate();
  const weekDay = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'][today.getDay()];
  
  const term = getCurrentSolarTerm(today);
  const termInfo = solarTerms[term];
  const zhuYou = zhuYouMethods[termInfo.zhuyou] || zhuYouMethods['调和气血'];
  
  // 今日经络养护（简化）
  const wuxingDay = 'wood'; // 春季木旺，养肝
  const jingluo = wuxingDay === 'wood' ? {
    name: '肝经',
    method: '推揉肝经，从大腿根部向下推至膝盖，左右各五十次，疏肝理气。'
  } : { name: '肝经', method: '保持疏通' };
  
  // 饮食建议
  let diet = '';
  if (term === '春分') {
    diet = '春分时节阴阳平衡，饮食宜均衡五味，可适当吃春季应季野菜：荠菜、香椿，忌过大补，保持肝气舒畅。';
  } else if (term.includes('春')) {
    diet = '春季养肝，宜多吃绿色蔬菜，少酸增甘，养脾护肝。';
  }
  
  // 输出
  const output = `# 🌿 今日中医祝由养生 · ${year}年${month}月${day}日 ${weekDay}

## 今日节气：${term}（${termInfo.date}）
养生方向：**${termInfo.yang sheng}**

## 今日祝由法：${termInfo.zhuyou}

\`\`\`
${zhuYou.method}
\`\`\`

${zhuYou.note}

## 经络养护：${jingluo.name}
${jingluo.method}

## 今日饮食建议
${diet}

## 作息提醒
${term === '春分' ? '春分宜早睡早起，适当户外活动，吸收春阳升发之气，保持情绪开朗。' : ''}
`;

  return output;
}

// 查询中医名家
function searchDoctor(name) {
  const doctor = famousDoctors[name];
  if (!doctor) {
    return `未找到 ${name} 的资料，当前知识库收录：${Object.keys(famousDoctors).join('、')}`;
  }
  
  return `# 👨‍⚕️ 中医名家：${name}（${doctor.dynasty}）

**代表作**：${doctor.work.join('、')}

## 主要贡献
${doctor.contribution}

## 名言
> ${doctor.quote}
`;
}

// 主函数
function main() {
  const args = process.argv.slice(2);
  const query = args[0];
  
  if (query) {
    console.log(searchDoctor(query));
  } else {
    console.log(generateDailyHealth());
  }
}

if (require.main === module) {
  main();
}

module.exports = { generateDailyHealth, searchDoctor, famousDoctors, solarTerms, zhuYouMethods };
