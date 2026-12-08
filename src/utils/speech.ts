import type { Card, Deck } from '../types';

// Mapa completo das sílabas do Mandarim Padrão (Pinyin -> 5 tons: [1º, 2º, 3º, 4º, neutro])
// Usa caracteres monofônicos/padrão de alta frequência (incluindo 一/不/你好 para sandhi tonal nativo no TTS)
const PINYIN_SYLLABLE_CHARS: Record<string, string> = {
  a: '阿啊啊阿吖',
  ai: '哀挨矮爱哎',
  an: '安俺俺按安',
  ang: '肮昂仰盎昂',
  ao: '凹熬袄奥熬',
  ba: '八拔把爸吧',
  bai: '掰白百拜白',
  ban: '班搬板半般',
  bang: '帮绑榜棒帮',
  bao: '包薄饱抱包',
  bei: '杯陪北被呗',
  ben: '奔本本笨本',
  beng: '崩甭绷蹦崩',
  bi: '逼鼻比必比',
  bian: '边编扁变边',
  biao: '标嫖表裱标',
  bie: '憋别瘪别憋',
  bin: '宾濒禀鬓宾',
  bing: '冰兵丙病冰',
  bo: '波伯跛播啵',
  bu: '杯不补不不',
  ca: '擦擦礤擦擦',
  cai: '猜才彩菜才',
  can: '餐残惨灿餐',
  cang: '苍藏沧舱苍',
  cao: '操曹草糙操',
  ce: '侧策测册侧',
  cen: '参岑岑谶岑',
  ceng: '噌层蹭蹭层',
  cha: '叉茶察差叉',
  chai: '拆柴钗虿柴',
  chan: '搀馋产颤搀',
  chang: '昌常厂唱尝',
  chao: '抄潮吵炒抄',
  che: '车扯尺彻车',
  chen: '琛陈尘趁臣',
  cheng: '称成逞秤程',
  chi: '吃池尺赤吃',
  chong: '充虫宠冲充',
  chou: '抽愁丑臭抽',
  chu: '出除楚处出',
  chua: '欻欻欻歘欻',
  chuai: '揣怀揣踹揣',
  chuan: '穿船喘串穿',
  chuang: '窗床闯创窗',
  chui: '吹垂锤吹吹',
  chun: '春纯蠢春春',
  chuo: '戳绰逴绰戳',
  ci: '疵词此次疵',
  cong: '聪从丛匆聪',
  cou: '凑凑凑凑凑',
  cu: '粗殂醋促粗',
  cuan: '蹿攒窜篡蹿',
  cui: '催摧璀脆催',
  cun: '村存忖寸村',
  cuo: '搓矬撮错搓',
  da: '搭答打大哒',
  dai: '呆歹傣带待',
  dan: '单谈胆但单',
  dang: '当挡党荡当',
  dao: '刀导岛到道',
  de: '得德得特的',
  dei: '得得得得得',
  den: '扽扽扽扽扽',
  deng: '灯等戥邓灯',
  di: '低敌底弟地',
  dia: '嗲嗲嗲嗲嗲',
  dian: '颠典点电点',
  diao: '雕调鸟掉雕',
  die: '爹碟姐跌爹',
  ding: '丁顶顶定丁',
  diu: '丢丢丢丢丢',
  dong: '东懂懂动东',
  dou: '都读抖豆都',
  du: '督读赌度都',
  duan: '端团短段端',
  dui: '堆颓队对对',
  dun: '吨囤盹顿吨',
  duo: '多夺朵舵多',
  e: '阿鹅恶饿呃',
  ei: '诶诶诶诶诶',
  en: '恩摁摁摁恩',
  eng: '鞥鞥鞥鞥鞥',
  er: '儿而尔二儿',
  fa: '发罚法发发',
  fan: '帆凡反饭烦',
  fang: '方防访放坊',
  fei: '飞肥匪费飞',
  fen: '分坟粉份分',
  feng: '风逢讽奉风',
  fo: '佛佛佛佛佛',
  fou: '否蜉否缶否',
  fu: '夫扶府父服',
  ga: '旮嘎噶尬旮',
  gai: '该孩改概该',
  gan: '干赶敢看干',
  gang: '刚扛港杠刚',
  gao: '高搞稿告高',
  ge: '歌格葛个个',
  gei: '给给给给给',
  gen: '根跟艮亘根',
  geng: '耕颈梗更更',
  gong: '工共巩共工',
  gou: '沟狗狗够沟',
  gu: '姑骨古故姑',
  gua: '瓜刮寡挂瓜',
  guai: '乖拐拐怪乖',
  guan: '关管馆惯官',
  guang: '光广广逛光',
  gui: '归轨鬼贵归',
  gun: '滚滚滚棍滚',
  guo: '锅国果过过',
  ha: '哈蛤哈铪哈',
  hai: '嗨孩海害嗨',
  han: '酣寒喊汉含',
  hang: '夯航肮巷航',
  hao: '蒿毫好号好',
  he: '喝和可贺呵',
  hei: '黑黑黑嘿黑',
  hen: '哼痕很恨很',
  heng: '哼恒横横哼',
  hong: '轰红哄哄轰',
  hou: '齁猴吼后候',
  hu: '呼胡虎护乎',
  hua: '花华化话花',
  huai: '怀淮踝坏怀',
  huan: '欢环缓换欢',
  huang: '荒黄恍晃荒',
  hui: '灰回毁会会',
  hun: '昏魂混混昏',
  huo: '喝活火或伙',
  ji: '机及几记几',
  jia: '家夹假价家',
  jian: '间钱简见见',
  jiang: '江讲奖降将',
  jiao: '教嚼脚叫交',
  jie: '接节姐借姐',
  jin: '今仅紧进斤',
  jing: '京井景静睛',
  jiong: '窘炯迥窘炯',
  jiu: '究九久就就',
  ju: '居局举句句',
  juan: '捐卷卷倦捐',
  jue: '撅绝觉决觉',
  jun: '军均窘俊军',
  ka: '咖卡卡喀咖',
  kai: '开凯慨忾开',
  kan: '刊扛砍看刊',
  kang: '康扛慷抗康',
  kao: '尻考烤靠考',
  ke: '科咳可客克',
  kei: '剋剋剋剋剋',
  ken: '肯垦恳裉肯',
  keng: '坑吭坎铿坑',
  kong: '空扛孔控空',
  kou: '抠口口扣口',
  ku: '哭苦苦库哭',
  kua: '夸垮垮跨夸',
  kuai: '崴蒯块快快',
  kuan: '宽款款髋宽',
  kuang: '筐狂夼况筐',
  kui: '亏魁傀愧亏',
  kun: '昆捆捆困昆',
  kuo: '括阔廓扩阔',
  la: '拉旯喇辣啦',
  lai: '来来赖赖来',
  lan: '兰蓝览烂兰',
  lang: '捞狼朗浪郎',
  lao: '捞劳老烙老',
  le: '勒乐了乐了',
  lei: '勒雷垒累嘞',
  leng: '棱棱冷愣棱',
  li: '哩离里力里',
  lia: '俩俩俩俩俩',
  lian: '连联脸练连',
  liang: '撩凉两亮量',
  liao: '撩聊了料了',
  lie: '咧裂咧列咧',
  lin: '拎林凛吝林',
  ling: '拎零领令灵',
  liu: '溜留柳六溜',
  lo: '咯咯咯咯咯',
  long: '聋龙拢弄龙',
  lou: '搂楼篓露喽',
  lu: '噜卢鲁路噜',
  luan: '孪峦卵乱峦',
  lun: '抡伦仑论伦',
  luo: '啰罗裸落啰',
  lü: '驴驴旅绿驴',
  lüe: '掠略略略略',
  ma: '妈麻马骂吗',
  mai: '埋埋买卖麦',
  man: '颟瞒满慢曼',
  mang: '忙忙莽忙忙',
  mao: '猫毛卯帽毛',
  me: '么么么么么',
  mei: '枚没美妹枚',
  men: '闷门满闷们',
  meng: '蒙盟猛梦蒙',
  mi: '咪迷米密咪',
  mian: '蔫棉免面面',
  miao: '喵苗秒妙喵',
  mie: '咩灭蔑灭咩',
  min: '民民敏抿民',
  ming: '鸣明敏命明',
  miu: '谬谬谬谬谬',
  mo: '摸磨抹末么',
  mou: '哞谋某谋谋',
  mu: '母模母木木',
  na: '那拿哪那呐',
  nai: '乃奶奶耐奶',
  nan: '囡男腩难男',
  nang: '囊囊攮齉囊',
  nao: '孬挠脑闹脑',
  ne: '呢呢呐讷呢',
  nei: '馁雷哪内内',
  nen: '嫩恁嫩嫩嫩',
  neng: '能能能能能',
  ni: '妮泥你腻呢',
  nian: '拈年捻念年',
  niang: '娘娘酿酿娘',
  niao: '鸟鸟鸟尿鸟',
  nie: '捏茶乜孽捏',
  nin: '您您您您您',
  ning: '柠宁拧泞宁',
  niu: '妞牛扭拗牛',
  nong: '农浓拢弄农',
  nou: '耨耨耨耨耨',
  nu: '奴奴努怒奴',
  nuan: '暖暖暖暖暖',
  nun: '黁黁黁黁黁',
  nuo: '挪挪诺诺诺',
  nü: '女女女女女',
  nüe: '虐虐虐虐虐',
  o: '喔哦噢哦哦',
  ou: '欧偶偶怄欧',
  pa: '趴爬啪怕啪',
  pai: '拍排迫派拍',
  pan: '攀盘判盼盘',
  pang: '滂旁耪胖旁',
  pao: '抛袍跑泡抛',
  pei: '胚陪呸配陪',
  pen: '喷盆本喷盆',
  peng: '烹朋捧碰朋',
  pi: '批皮匹屁批',
  pian: '篇便扁骗片',
  piao: '飘瓢瞟票飘',
  pie: '氕撇撇瞥撇',
  pin: '拼贫品聘拼',
  ping: '乒平品聘平',
  po: '坡婆叵破泼',
  pou: '剖抔掊剖剖',
  pu: '扑葡朴铺扑',
  qi: '七其起气气',
  qia: '掐卡卡恰掐',
  qian: '千钱浅欠前',
  qiang: '枪强抢呛枪',
  qiao: '敲桥巧俏悄',
  qie: '切茄且去切',
  qin: '亲琴寝沁亲',
  qing: '清情请庆轻',
  qiong: '穹穷穷穹穷',
  qiu: '秋求糗秋秋',
  qu: '区渠取去去',
  quan: '圈全犬劝全',
  que: '缺瘸却确却',
  qun: '群群群群群',
  ran: '然然染然然',
  rang: '嚷瓤壤让嚷',
  rao: '饶饶扰绕饶',
  re: '惹热惹热惹',
  ren: '人仁忍认人',
  reng: '扔仍扔扔仍',
  ri: '日日日日日',
  rong: '容荣冗融容',
  rou: '柔柔蹂肉柔',
  ru: '如儒乳入如',
  rua: '挼挼挼挼挼',
  ruan: '软软软软软',
  rui: '瑞蕤蕊瑞瑞',
  run: '润润润润润',
  ruo: '若弱弱弱若',
  sa: '撒萨洒萨撒',
  sai: '腮塞赛赛腮',
  san: '三散伞散三',
  sang: '丧嗓搡丧桑',
  sao: '搔扫嫂臊扫',
  se: '色瑟色涩色',
  sen: '森森森森森',
  seng: '僧僧僧僧僧',
  sha: '沙啥傻厦沙',
  shai: '筛筛色晒筛',
  shan: '山啥闪善山',
  shang: '商裳赏上上',
  shao: '烧勺少少烧',
  she: '奢舌舍设奢',
  shei: '谁谁谁谁谁',
  shen: '深什审甚什',
  sheng: '生绳省胜生',
  shi: '师十使是事',
  shou: '收熟手受手',
  shu: '书熟属树叔',
  shua: '刷耍耍刷刷',
  shuai: '衰甩甩帅衰',
  shuan: '拴栓拴涮拴',
  shuang: '双爽爽双双',
  shui: '谁谁水睡水',
  shun: '吮顺吮顺顺',
  shuo: '说勺硕说烁',
  si: '司死死四思',
  song: '松怂耸送松',
  sou: '搜艘叟嗽搜',
  su: '苏俗宿诉苏',
  suan: '酸算算算酸',
  sui: '虽随髓岁岁',
  sun: '孙损损逊孙',
  suo: '缩索所缩所',
  ta: '他达塔踏他',
  tai: '胎台太态太',
  tan: '滩谈坦叹谈',
  tang: '汤堂躺趟堂',
  tao: '涛逃讨套萄',
  te: '特特特特特',
  teng: '腾疼腾滕疼',
  ti: '梯提体替体',
  tian: '天甜舔掭天',
  tiao: '挑条窕跳条',
  tie: '贴铁铁帖贴',
  ting: '听亭挺听听',
  tong: '通同统痛同',
  tou: '偷头抖透头',
  tu: '秃图土兔图',
  tuan: '湍团疃彖团',
  tui: '推颓腿退推',
  tun: '吞屯氽褪吞',
  tuo: '托陀妥拓托',
  wa: '挖娃瓦袜哇',
  wai: '歪崴崴外歪',
  wan: '弯完晚万完',
  wang: '汪王往忘望',
  wei: '威围伟为位',
  wen: '温文吻问们',
  weng: '翁嗡蓊瓮翁',
  wo: '窝我我握我',
  wu: '屋无五物务',
  xi: '西习洗细息',
  xia: '瞎匣傻下下',
  xian: '先闲显现先',
  xiang: '香详想向想',
  xiao: '消学小笑小',
  xie: '些鞋写谢些',
  xin: '心寻新信新',
  xing: '星行醒姓星',
  xiong: '兄雄炯胸兄',
  xiu: '休宿朽秀休',
  xu: '需徐许续蓄',
  xuan: '宣悬选炫宣',
  xue: '薛学雪血学',
  xun: '熏寻训讯寻',
  ya: '丫牙雅亚呀',
  yan: '烟言眼燕烟',
  yang: '央羊养样样',
  yao: '邀摇咬要要',
  ye: '耶爷也业耶',
  yi: '一移以意一',
  yin: '因银引印因',
  ying: '应迎影硬应',
  yo: '哟哟哟哟哟',
  yong: '拥勇永用用',
  you: '优由有又友',
  yu: '迂鱼雨玉语',
  yuan: '冤元远院员',
  yue: '约月月月月',
  yun: '晕云允运云',
  za: '咂杂咋咂咱',
  zai: '灾咱宰在在',
  zan: '簪咱攒赞咱',
  zang: '赃藏驵葬脏',
  zao: '遭凿早造早',
  ze: '则责怎仄则',
  zei: '贼贼贼贼贼',
  zen: '簪咱怎谮怎',
  zeng: '曾增综赠曾',
  zha: '扎闸眨乍渣',
  zhai: '斋宅窄债斋',
  zhan: '沾展展站沾',
  zhang: '张长涨丈张',
  zhao: '招着找照着',
  zhe: '遮折者这着',
  zhei: '这这这这这',
  zhen: '真枕枕阵真',
  zheng: '争整整正正',
  zhi: '只直指至知',
  zhong: '中种肿重中',
  zhou: '州轴肘昼州',
  zhu: '猪竹主住住',
  zhua: '抓爪爪抓抓',
  zhuai: '拽拽转拽拽',
  zhuan: '专转转传专',
  zhuang: '装撞壮壮庄',
  zhui: '追坠缀坠追',
  zhun: '谆准准谆准',
  zhuo: '桌浊拙捉桌',
  zi: '资词紫字子',
  zong: '宗总总纵宗',
  zou: '邹走走奏走',
  zu: '租足组卒租',
  zuan: '钻攥纂赚钻',
  zui: '堆嘴嘴最最',
  zun: '尊尊撙遵尊',
  zuo: '作昨左做作',
};

// Vocabulário comum em Pinyin sem acentos para pronúncia perfeita caso o usuário digite sem tons num baralho de Mandarim
const UNTONED_MANDARIN_WORDS: Record<string, string> = {
  nihao: '你好',
  ninhao: '您好',
  xiexie: '谢谢',
  bukeqi: '不客气',
  zaijian: '再见',
  duibuqi: '对不起',
  meiguanxi: '没关系',
  qingwen: '请问',
  shenme: '什么',
  zenme: '怎么',
  zenmeyang: '怎么样',
  duoshao: '多少',
  duoshaoqian: '多少钱',
  xihuan: '喜欢',
  gaoxing: '高兴',
  pengyou: '朋友',
  xuesheng: '学生',
  laoshi: '老师',
  zhongguo: '中国',
  zhongwen: '中文',
  hanyu: '汉语',
  putonghua: '普通话',
  baxi: '巴西',
  zaoshang: '早上',
  zaoshanghao: '早上好',
  wanshang: '晚上',
  wanshanghao: '晚上好',
  xiawuhao: '下午好',
  wanan: '晚安',
  jintian: '今天',
  mingtian: '明天',
  zuotian: '昨天',
  xianzai: '现在',
  piaoliang: '漂亮',
  dongxi: '东西',
  zhidao: '知道',
  renshi: '认识',
  keyi: '可以',
  meiyou: '没有',
  women: '我们',
  nimen: '你们',
  tamen: '他们',
  zheli: '这里',
  nali: '那里',
  xiansheng: '先生',
  xiaojie: '小姐',
  diannao: '电脑',
  shouji: '手机',
  shijian: '时间',
  gongzuo: '工作',
  xuexi: '学习',
  chifan: '吃饭',
  heshui: '喝水',
};

export const SPEECH_SPEED_OPTIONS = [0.6, 0.8, 1.0, 1.25] as const;
export const SHADOWING_SPEECH_RATE = 0.7;

export const normalizeSpeechRate = (rate?: number | null): number => {
  if (typeof rate !== 'number' || !Number.isFinite(rate)) return 1.0;
  let closest: number = 1.0;
  let bestDiff = Infinity;
  for (const opt of SPEECH_SPEED_OPTIONS) {
    const diff = Math.abs(rate - opt);
    if (diff <= bestDiff) {
      bestDiff = diff;
      closest = opt;
    }
  }
  return closest;
};

export interface PinyinToneSegment {
  text: string;
  tone: 0 | 1 | 2 | 3 | 4 | 5;
}

export interface FrontProgressiveParts {
  cleanFrontHtml: string;
  effectivePhonetic: string;
  hasPhoneticLayer: boolean;
  isHanziFront: boolean;
}

const ENGLISH_COMMON_WORDS = new Set([
  'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'i', 'it', 'for',
  'not', 'on', 'with', 'he', 'as', 'you', 'do', 'at', 'this', 'but', 'his', 'by',
  'from', 'they', 'we', 'say', 'her', 'she', 'or', 'an', 'will', 'my', 'one', 'all',
  'would', 'there', 'their', 'what', 'so', 'up', 'out', 'if', 'about', 'who', 'get',
  'which', 'go', 'me', 'when', 'make', 'can', 'like', 'time', 'just', 'him', 'know',
  'take', 'people', 'into', 'year', 'your', 'good', 'some', 'could', 'them', 'see',
  'other', 'than', 'then', 'now', 'look', 'only', 'come', 'its', 'over', 'think',
  'also', 'back', 'after', 'use', 'two', 'how', 'our', 'work', 'first', 'well',
  'way', 'even', 'new', 'want', 'because', 'any', 'these', 'give', 'day', 'most',
  'us', 'is', 'are', 'am', 'was', 'were', 'been', 'has', 'had', 'does', 'did',
  'should', 'must', 'might', 'may', 'hello', 'hi', 'bye', 'goodbye', 'please',
  'thank', 'thanks', 'sorry', 'morning', 'afternoon', 'evening', 'night', 'today',
  'tomorrow', 'yesterday', 'always', 'never', 'really', 'very', 'much', 'many',
  'more', 'here', 'where', 'why', 'while', 'though', 'although', 'before', 'through',
  'every', 'still', 'already', 'yet', 'again', 'house', 'home', 'water', 'food',
  'book', 'friend', 'family', 'study', 'learn', 'speak', 'talk', 'read', 'write',
  'listen', 'eat', 'drink', 'sleep', 'love', 'need', 'feel', 'tell', 'ask', 'apple',
  'dog', 'cat', 'world', 'life', 'thing', 'things', 'man', 'woman', 'child',
  'big', 'small', 'bad', 'old', 'nice', 'happy', 'sorry', 'welcome', 'yes',
]);

// Palavras/padrões comuns em Português para nunca confundir traduções em PT-BR com Pinyin sem acento
const PORTUGUESE_COMMON_WORDS = new Set([
  'o', 'a', 'os', 'as', 'um', 'uma', 'uns', 'umas', 'de', 'do', 'da', 'dos', 'das',
  'em', 'no', 'na', 'nos', 'nas', 'por', 'para', 'com', 'sem', 'sob', 'sobre',
  'eu', 'tu', 'ele', 'ela', 'nos', 'vos', 'eles', 'elas', 'voce', 'voces', 'meu', 'minha',
  'seu', 'sua', 'este', 'esta', 'isso', 'aquilo', 'que', 'quem', 'qual', 'onde', 'quando',
  'como', 'porque', 'sim', 'nao', 'bom', 'boa', 'dia', 'tarde', 'noite', 'ola', 'oi',
  'tchau', 'adeus', 'obrigado', 'obrigada', 'favor', 'desculpa', 'desculpe', 'licenca',
  'ser', 'estar', 'ter', 'haver', 'fazer', 'ir', 'vir', 'ver', 'dar', 'saber', 'poder',
  'querer', 'falar', 'comer', 'beber', 'dormir', 'amar', 'gostar', 'estudar', 'trabalhar',
  'morar', 'viver', 'casa', 'agua', 'comida', 'amigo', 'amiga', 'familia', 'pai', 'mae',
  'filho', 'filha', 'irmao', 'irma', 'homem', 'mulher', 'pessoa', 'pessoas', 'tempo',
  'ano', 'anos', 'mes', 'hoje', 'amanha', 'ontem', 'agora', 'muito', 'pouco', 'mais',
  'menos', 'tudo', 'nada', 'bem', 'mal', 'grande', 'pequeno', 'novo', 'velho', 'bonito',
  'livro', 'escola', 'professor', 'aluno', 'trabalho', 'dinheiro', 'pais', 'cidade', 'nome',
]);

const HANZI_REGEX = /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/;
const KANA_REGEX = /[\u3040-\u30ff]/;
const HANGUL_REGEX = /[\uac00-\ud7af\u1100-\u11ff]/;

// Vogais tonais exclusivas do Pinyin (mácron 1º tom, caron 3º tom, trema ü, e graves ì/ù que não existem em PT)
const PINYIN_EXCLUSIVE_DIACRITIC_REGEX = /[āēīōūǎěǐǒǔǖǘǚǜìùĀĒĪŌŪǍĚǏǑǓǕǗǙǛÌÙ]/;
const PINYIN_ANY_TONE_VOWEL_REGEX = /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜüĀÁǍÀĒÉĚÈĪÍǏÌŌÓǑÒŪÚǓÙǕǗǙǛÜ]/;
const PORTUGUESE_EXCLUSIVE_DIACRITIC_REGEX = /[çãõêôâÇÃÕÊÔÂ]/;

const TONE_VOWEL_MAP: Record<string, { base: string; tone: number }> = {
  ā: { base: 'a', tone: 1 }, á: { base: 'a', tone: 2 }, ǎ: { base: 'a', tone: 3 }, à: { base: 'a', tone: 4 },
  ē: { base: 'e', tone: 1 }, é: { base: 'e', tone: 2 }, ě: { base: 'e', tone: 3 }, è: { base: 'e', tone: 4 },
  ī: { base: 'i', tone: 1 }, í: { base: 'i', tone: 2 }, ǐ: { base: 'i', tone: 3 }, ì: { base: 'i', tone: 4 },
  ō: { base: 'o', tone: 1 }, ó: { base: 'o', tone: 2 }, ǒ: { base: 'o', tone: 3 }, ò: { base: 'o', tone: 4 },
  ū: { base: 'u', tone: 1 }, ú: { base: 'u', tone: 2 }, ǔ: { base: 'u', tone: 3 }, ù: { base: 'u', tone: 4 },
  ǖ: { base: 'ü', tone: 1 }, ǘ: { base: 'ü', tone: 2 }, ǚ: { base: 'ü', tone: 3 }, ǜ: { base: 'ü', tone: 4 },
  ü: { base: 'ü', tone: 5 },
};

const SORTED_SYLLABLES = Object.keys(PINYIN_SYLLABLE_CHARS).sort(
  (a, b) => b.length - a.length
);

interface ParsedSyllable {
  syllable: string;
  tone: number; // 1..5
}

/**
 * Normaliza marcas combinantes Unicode (NFD -> vogais tonais pré-compostas do Pinyin)
 * para lidar com textos colados de PDFs, macOS, dicionários ou Anki.
 */
const normalizePinyinUnicode = (input: string): string => {
  let s = input.normalize('NFD');
  // u + trema (\u0308) + marca tonal opcional
  s = s
    .replace(/u\u0308\u0304/gi, 'ǖ')
    .replace(/u\u0308\u0301/gi, 'ǘ')
    .replace(/u\u0308\u030c/gi, 'ǚ')
    .replace(/u\u0308\u0300/gi, 'ǜ')
    .replace(/\u0304\u0308/g, '\u0308\u0304')
    .replace(/u\u0308/gi, 'ü');
  s = s.normalize('NFC');
  // Após j, q, x, y o som ü é grafado com u no Pinyin padrão
  s = s
    .replace(/([jqxyJQXY])ǖ/g, '$1ū')
    .replace(/([jqxyJQXY])ǘ/g, '$1ú')
    .replace(/([jqxyJQXY])ǚ/g, '$1ǔ')
    .replace(/([jqxyJQXY])ǜ/g, '$1ù')
    .replace(/([jqxyJQXY])ü/g, '$1u');
  return s;
};

// Marcadores exclusivos para detecção segura do verso traduzido em Português sem falsos positivos
const SPANISH_EXCLUSIVE_CHAR_REGEX = /[¿¡ñÑ]/;

// Palavras exclusivamente portuguesas (jamais compartilhadas com Inglês ou Espanhol)
const PORTUGUESE_STRONG_WORDS = new Set([
  'uma', 'umas', 'nao', 'voce', 'voces', 'entao', 'tambem', 'ate',
  'eles', 'elas', 'dele', 'dela', 'deles', 'delas', 'isso', 'isto', 'aquilo',
  'muito', 'muita', 'muitos', 'muitas', 'pouco', 'pouca', 'tudo',
  'hoje', 'ontem', 'amanha', 'embora', 'ainda', 'talvez', 'apenas', 'quase',
  'fazer', 'dizer', 'querer', 'estudar', 'trabalhar', 'precisar', 'conseguir',
  'obrigado', 'obrigada', 'noite', 'coisa', 'coisas',
  'tenho', 'temos', 'tinha', 'estou', 'estamos', 'estava', 'estivesse',
  'pelo', 'pela', 'pelos', 'pelas', 'numa', 'dessa', 'desse', 'nessa', 'nesse',
  'minha', 'minhas', 'meus', 'nosso', 'nossa', 'cachorro', 'menino', 'menina',
  'mulher', 'trabalho', 'dinheiro',
]);

const FOREIGN_STOPWORDS = new Set([
  // Inglês
  'the', 'and', 'with', 'from', 'this', 'that', 'these', 'those', 'have', 'has',
  'had', 'would', 'could', 'should', 'will', 'what', 'where', 'when', 'which',
  'while', 'through', 'though', 'although', 'because', 'before', 'after',
  'about', 'into', 'always', 'never', 'really', 'very', 'good', 'morning',
  'hello', 'please', 'thank', 'thanks', 'your', 'their', 'they', 'were', 'been',
  // Espanhol
  'el', 'los', 'las', 'una', 'unas', 'unos', 'yo', 'usted', 'ustedes',
  'nosotros', 'ellos', 'ellas', 'estoy', 'tiene', 'tienen', 'quiero', 'puede',
  'hacer', 'decir', 'hablar', 'muy', 'mucho', 'mucha', 'pero', 'aunque',
  'mientras', 'todavia', 'despues', 'siempre', 'ayer', 'ahora', 'hoy', 'donde',
  'cuando', 'hola', 'gracias', 'buenos', 'buenas',
]);

const IPA_SYMBOLS_REGEX = /[ɪʊəɛæɑɒɔʌɜːˈˌθðʃʒŋɡɹɾβɣʎɲ]/;

/**
 * Infere o idioma de voz ideal a partir do nome do baralho quando o usuário
 * deixou o padrão ('pt-BR' ou 'auto') ao criar/importar um baralho de idiomas.
 */
export const inferVoiceLangFromDeckName = (deckName?: string): string | null => {
  if (!deckName) return null;
  const name = deckName.toLowerCase();
  if (
    /mandarim|chin[eê]s|chinese|zhongwen|putonghua|hsk|pinyin|普通话|中文|汉语|漢語/.test(
      name
    )
  ) {
    return /tradicional|taiwan|繁體/.test(name) ? 'zh-TW' : 'zh-CN';
  }
  if (/japon[eê]s|japanese|nihongo|jlpt|hiragana|katakana|日本語/.test(name)) {
    return 'ja-JP';
  }
  if (/coreano|korean|hangul|topik|한국어/.test(name)) {
    return 'ko-KR';
  }
  if (/ingl[eê]s|english|\btoefl\b|\bielts\b|\btoeic\b/.test(name)) {
    return /brit[aâ]nico|reino unido|\buk\b|british/.test(name) ? 'en-GB' : 'en-US';
  }
  if (/espanhol|spanish|espa[nñ]ol|castellano|\bdele\b/.test(name)) {
    return /m[eé]xic|latino|am[eé]rica|argentin|colomb/.test(name)
      ? 'es-MX'
      : 'es-ES';
  }
  if (/franc[eê]s|french|fran[cç]ais/.test(name)) {
    return 'fr-FR';
  }
  if (/alem[aã]o|german|deutsch/.test(name)) {
    return 'de-DE';
  }
  if (/portugu[eê]s.*portugal|\bpt-pt\b/.test(name)) {
    return 'pt-PT';
  }
  return null;
};

export const resolveEffectiveDeckLang = (deck?: Deck | null): string => {
  const configured = deck?.voiceLang;
  if (configured && configured !== 'auto' && configured !== 'pt-BR') {
    return configured;
  }
  const inferred = inferVoiceLangFromDeckName(deck?.name);
  if (inferred) return inferred;
  if (configured && configured !== 'auto') return configured;
  return 'pt-BR';
};

export const isMandarinDeckContext = (deck?: Deck | null): boolean => {
  if (!deck) return false;
  const effectiveLang = resolveEffectiveDeckLang(deck).toLowerCase();
  if (effectiveLang.startsWith('zh')) return true;
  return (deck.cards || []).some(
    (c) =>
      HANZI_REGEX.test(c.front || '') ||
      HANZI_REGEX.test(c.back || '') ||
      PINYIN_EXCLUSIVE_DIACRITIC_REGEX.test(c.phonetic || '')
  );
};

export const shouldColorPinyinTonesForDeck = (deck?: Deck | null): boolean => {
  if (!deck) return false;
  if (typeof deck.colorPinyinTones === 'boolean') return deck.colorPinyinTones;
  return isMandarinDeckContext(deck);
};

const scoreTextAsPortuguese = (text: string): number => {
  if (!text || HANZI_REGEX.test(text) || KANA_REGEX.test(text) || HANGUL_REGEX.test(text)) {
    return 0;
  }
  if (SPANISH_EXCLUSIVE_CHAR_REGEX.test(text)) return 0;

  let score = 0;
  if (PORTUGUESE_EXCLUSIVE_DIACRITIC_REGEX.test(text)) score += 7;
  if (/[áéíóúàÁÉÍÓÚÀ]/.test(text) && !PINYIN_EXCLUSIVE_DIACRITIC_REGEX.test(text)) {
    score += 4;
  }
  if (/(?:ção|ções|dade|mente|lh|nh)/i.test(text)) score += 3;

  const words = text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z'\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

  for (const w of words) {
    if (PORTUGUESE_STRONG_WORDS.has(w)) score += 4;
    else if (PORTUGUESE_COMMON_WORDS.has(w)) score += 2.5;
  }
  return score;
};

const scoreTextAsEnglish = (text: string): number => {
  if (!text || HANZI_REGEX.test(text) || KANA_REGEX.test(text) || HANGUL_REGEX.test(text)) {
    return 0;
  }
  let score = 0;
  if (PORTUGUESE_EXCLUSIVE_DIACRITIC_REGEX.test(text)) score -= 5;
  if (
    /\b(?:i'm|you're|he's|she's|it's|we're|they're|don't|doesn't|didn't|won't|wouldn't|can't|couldn't|shouldn't|isn't|aren't|wasn't|weren't|haven't|hasn't|hadn't|let's|that's|what's|there's)\b/i.test(
      text
    )
  ) {
    score += 4;
  }
  if (/\b\w*(?:th|wh|sh|ck|ght|ing|ness|less|ould)\w*\b/i.test(text)) {
    score += 2;
  }

  const words = text
    .toLowerCase()
    .replace(/[^a-z'\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

  for (const w of words) {
    const cleanW = w.replace(/^'+|'+$/g, '');
    if (ENGLISH_COMMON_WORDS.has(cleanW)) score += 3;
  }
  return score;
};

/**
 * Detecta automaticamente qual face do cartão contém o idioma-alvo (Inglês, Mandarim, etc.)
 * para que o auto-play em cartões reversíveis (ex: PT -> EN ou PT -> ZH) toque no verso.
 */
export const resolveAutoPlayFace = (
  card?: Card | null,
  deck?: Deck | null
): 'front' | 'back' => {
  if (!card) return 'front';
  if (card.audioOnly || card.audioOnlyFront) return 'front';

  const frontText = cleanHtmlForSpeech(card.front);
  const backText = cleanHtmlForSpeech(card.back);
  if (!backText) return 'front';
  if (!frontText) return 'back';

  const effectiveLang = resolveEffectiveDeckLang(deck);
  const baseLang = effectiveLang.toLowerCase().split('-')[0];

  // 1. Mandarim (Hanzi ou Pinyin): funciona inclusive em baralhos mistos ou 'auto'
  const frontHasHanzi = HANZI_REGEX.test(frontText);
  const backHasHanzi = HANZI_REGEX.test(backText);
  if (frontHasHanzi && !backHasHanzi) return 'front';
  if (!frontHasHanzi && backHasHanzi) return 'back';

  if (KANA_REGEX.test(frontText) && !KANA_REGEX.test(backText)) return 'front';
  if (!KANA_REGEX.test(frontText) && KANA_REGEX.test(backText)) return 'back';

  if (HANGUL_REGEX.test(frontText) && !HANGUL_REGEX.test(backText)) return 'front';
  if (!HANGUL_REGEX.test(frontText) && HANGUL_REGEX.test(backText)) return 'back';

  const frontHasPinyin =
    PINYIN_EXCLUSIVE_DIACRITIC_REGEX.test(frontText) ||
    (baseLang === 'zh' && Boolean(tryConvertPinyinToHanzi(frontText, true, card)));
  const backHasPinyin =
    PINYIN_EXCLUSIVE_DIACRITIC_REGEX.test(backText) ||
    (baseLang === 'zh' && Boolean(tryConvertPinyinToHanzi(backText, true, card)));
  if (frontHasPinyin && !backHasPinyin) return 'front';
  if (!frontHasPinyin && backHasPinyin) return 'back';

  // 2. Baralho em Português: mantém comportamento padrão na frente
  if (baseLang === 'pt') return 'front';

  // 3. Comparação bilíngue (PT <-> EN/ES/FR/DE)
  const stripParens = (s: string) =>
    s.replace(/\([^()\n]*\)|\[[^\]\n]*\]/g, ' ').replace(/\s+/g, ' ').trim() || s;
  const frontCore = stripParens(frontText);
  const backCore = stripParens(backText);

  const frontPt = scoreTextAsPortuguese(frontCore);
  const backPt = scoreTextAsPortuguese(backCore);

  if (baseLang === 'en') {
    const frontEn = scoreTextAsEnglish(frontCore);
    const backEn = scoreTextAsEnglish(backCore);
    const frontNet = frontEn - frontPt;
    const backNet = backEn - backPt;
    if (backNet > frontNet && (frontPt >= 2.5 || backNet >= 2)) {
      return 'back';
    }
    return 'front';
  }

  // Demais idiomas ocidentais (ES, FR, DE): se a frente é claramente PT e o verso não
  if (frontPt >= 4 && backPt < frontPt) {
    return 'back';
  }

  return 'front';
};

/**
 * Limpa HTML preservando quebras de linha e removendo anotações <rt>/<rp> (ruby/furigana/pinyin acima do hanzi)
 * e tags [sound:...] do Anki.
 */
export const cleanHtmlForSpeech = (htmlContent?: string): string => {
  if (!htmlContent) return '';
  let preCleaned = htmlContent
    .replace(/\[sound:[^\]]*\]/gi, ' ')
    .replace(/\{\{c\d+::([\s\S]*?)(?:::[\s\S]*?)?\}\}/gi, '$1');

  if (typeof document !== 'undefined') {
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = preCleaned;
    tempDiv
      .querySelectorAll('rt, rp, script, style')
      .forEach((el) => el.remove());
    tempDiv
      .querySelectorAll('br, p, div, li, tr, h1, h2, h3, h4, h5, h6')
      .forEach((el) => {
        if (el.tagName === 'BR') {
          el.replaceWith('\n');
        } else {
          el.append('\n');
        }
      });
    preCleaned = tempDiv.textContent || tempDiv.innerText || '';
  } else {
    preCleaned = preCleaned.replace(/<[^>]+>/g, ' ');
  }

  return preCleaned
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n+/g, '\n')
    .trim();
};

/**
 * Verifica de forma super conservadora se o VERSO de um cartão num baralho estrangeiro
 * é realmente uma tradução em Português (exige marcas exclusivas de PT e zero palavras estrangeiras).
 * Assim os cartões na língua-alvo NUNCA trocam de voz por engano!
 */
const isUnmistakablyPortugueseTranslation = (text: string): boolean => {
  if (SPANISH_EXCLUSIVE_CHAR_REGEX.test(text)) return false;

  const words = text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z'\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

  let foreignHits = 0;
  let ptStrongHits = 0;
  for (const w of words) {
    if (FOREIGN_STOPWORDS.has(w)) foreignHits += 1;
    if (PORTUGUESE_STRONG_WORDS.has(w)) ptStrongHits += 1;
  }

  if (foreignHits > 0) return false;
  if (PORTUGUESE_EXCLUSIVE_DIACRITIC_REGEX.test(text)) return true;
  return ptStrongHits >= 2;
};

/**
 * Remove transcrições fonéticas IPA (ex: /ˈʃedjuːl/ ou [θɔːt]) e traduções em Português entre parênteses
 * quando o lado principal do cartão está em Inglês ou Espanhol.
 */
const stripAnnotationsForForeignSpeech = (
  text: string,
  targetBaseLang: string
): string => {
  let cleaned = text
    .replace(/\/[^/\n]{1,50}\//g, (m) => (IPA_SYMBOLS_REGEX.test(m) ? ' ' : m))
    .replace(/\[[^\]\n]{1,50}\]/g, (m) => (IPA_SYMBOLS_REGEX.test(m) ? ' ' : m))
    .replace(/\([^()\n]{1,50}\)/g, (m) => (IPA_SYMBOLS_REGEX.test(m) ? ' ' : m));

  if (targetBaseLang === 'en' || targetBaseLang === 'es') {
    cleaned = cleaned.replace(/\(([^()\n]{2,80})\)/g, (full, inner) =>
      isUnmistakablyPortugueseTranslation(inner) ? ' ' : full
    );
  }

  return cleaned.replace(/\s+/g, ' ').trim() || text;
};

/**
 * Refina pontuação, lacunas, setas e abreviações para entonação natural sem alterar o idioma.
 */
export const enhanceTextForNaturalIntonation = (
  rawText: string,
  lang: string
): string => {
  const baseLang = lang.toLowerCase().split('-')[0];
  if (baseLang === 'zh' || baseLang === 'ja' || baseLang === 'ko') {
    return rawText
      .replace(/_{2,}/g, '，')
      .replace(/\s*(?:->|=>|→|⟶)\s*/g, '，')
      .trim();
  }

  let s = stripAnnotationsForForeignSpeech(rawText, baseLang);

  s = s
    .replace(/_{2,}/g, ', … ')
    .replace(/\[\.{2,}\]|\[…\]/g, ', … ')
    .replace(/\(\.{2,}\)|\(…\)/g, ' ')
    .replace(/\s*(?:<->|<=>|↔)\s*/g, ', ')
    .replace(/\s*(?:->|=>|→|⟶|➜)\s*/g, '. ')
    .replace(/(?:^|\n)\s*[•▪▸◦*-]\s+/g, '\n');

  if (baseLang === 'pt') {
    s = s
      .replace(/§§\s*(\d+)/gi, 'parágrafos $1')
      .replace(/§\s*(\d+º?)/gi, 'parágrafo $1')
      .replace(/\barts\.\s*/gi, 'artigos ')
      .replace(/\bart\.\s*(\d+)/gi, 'artigo $1')
      .replace(/\binc\.\s*/gi, 'inciso ')
      .replace(/\bn\.?[º°]\s*(\d+)/gi, 'número $1')
      .replace(/\bp\.\s*ex\./gi, 'por exemplo,')
      .replace(/\bex\.:\s*/gi, 'por exemplo: ')
      .replace(/\bobs\.:\s*/gi, 'observação: ')
      .replace(/\bcf\.\s+/gi, 'conforme ')
      .replace(/\bprofa\.\s+/gi, 'professora ')
      .replace(/\bprof\.\s+/gi, 'professor ')
      .replace(/\bdra\.\s+/gi, 'doutora ')
      .replace(/\bdr\.\s+/gi, 'doutor ')
      .replace(/\bsra\.\s+/gi, 'senhora ')
      .replace(/\bsr\.\s+/gi, 'senhor ')
      .replace(/\bvc\b/gi, 'você')
      .replace(/\bvcs\b/gi, 'vocês')
      .replace(/\btbm?\b/gi, 'também');
  } else if (baseLang === 'en') {
    s = s
      .replace(/\be\.g\.,?\s*/gi, 'for example, ')
      .replace(/\bi\.e\.,?\s*/gi, 'that is, ')
      .replace(/\bvs\.\s*/gi, 'versus ')
      .replace(/\bsb\.\b/gi, 'somebody')
      .replace(/\bsth\.\b/gi, 'something')
      .replace(/\bw\/o\b/gi, 'without')
      .replace(/\bw\/\s+/gi, 'with ');
  } else if (baseLang === 'es') {
    s = s
      .replace(/\bp\.\s*ej\.,?\s*/gi, 'por ejemplo, ')
      .replace(/\bUds\.\s*/g, 'ustedes ')
      .replace(/\bUd\.\s*/g, 'usted ')
      .replace(/\bSra\.\s+/gi, 'señora ')
      .replace(/\bSr\.\s+/gi, 'señor ')
      .replace(/\bDra\.\s+/gi, 'doctora ')
      .replace(/\bDr\.\s+/gi, 'doctor ')
      .replace(/\bn\.?[º°]\s*(\d+)/gi, 'número $1');
  }

  s = s
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, idx, arr) => {
      if (idx < arr.length - 1 && !/[.!?…:;—–,]$/.test(line)) {
        return `${line}.`;
      }
      return line;
    })
    .join(' ');

  return s.replace(/\s{2,}/g, ' ').trim() || rawText.trim();
};

/**
 * Extrai apenas o conteúdo em Chinês (Hanzi) quando o cartão mistura Hanzi + Pinyin + Tradução em Português
 * no mesmo lado (ex: "你好 (nǐ hǎo) - Olá" -> "你好").
 */
const extractChineseOnlySpeechText = (text: string): string => {
  let cleaned = text
    .replace(/\(([^()]*)\)/g, (full, inner) => (HANZI_REGEX.test(inner) ? full : ' '))
    .replace(/（([^（）]*)）/g, (full, inner) => (HANZI_REGEX.test(inner) ? full : ' '))
    .replace(/\[([^\[\]]*)\]/g, (full, inner) => (HANZI_REGEX.test(inner) ? full : ' '));

  const lines = cleaned
    .split(/\n+/)
    .map((line) =>
      line
        .split(/\s+(?:[-–—/|•=])\s+/)
        .filter((seg) => HANZI_REGEX.test(seg))
        .join('，')
    )
    .filter((line) => HANZI_REGEX.test(line));

  let result = lines.length > 0 ? lines.join('。') : cleaned;

  result = result
    .replace(/[A-Za-zÀ-ÿĀ-žǍ-ǜ]+(?:'[A-Za-zÀ-ÿĀ-žǍ-ǜ]+)*/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^[\s,.;:!?，。！？；：、\-–—]+|[\s\-–—]+$/g, '')
    .trim();

  return result || text;
};

/**
 * Converte uma palavra em Pinyin em uma lista de sílabas válidas do Mandarim.
 */
const parsePinyinWord = (rawWord: string): ParsedSyllable[] | null => {
  const normalized = normalizePinyinUnicode(rawWord.toLowerCase().trim()).replace(
    /v/g,
    'ü'
  );
  if (!normalized) return null;

  const plainAscii = normalized.replace(/['’-]/g, '');
  if (
    !PINYIN_ANY_TONE_VOWEL_REGEX.test(normalized) &&
    !/[1-5]/.test(normalized) &&
    UNTONED_MANDARIN_WORDS[plainAscii]
  ) {
    return [{ syllable: `__WORD__:${UNTONED_MANDARIN_WORDS[plainAscii]}`, tone: 1 }];
  }

  if (/['’-]/.test(normalized)) {
    const parts = normalized.split(/['’-]+/).filter(Boolean);
    const all: ParsedSyllable[] = [];
    for (const p of parts) {
      const parsed = parsePinyinWord(p);
      if (!parsed) return null;
      all.push(...parsed);
    }
    return all;
  }

  let baseStr = '';
  const charToneAt: number[] = [];
  for (let i = 0; i < normalized.length; i++) {
    const ch = normalized[i];
    const mapped = TONE_VOWEL_MAP[ch];
    if (mapped) {
      baseStr += mapped.base;
      charToneAt.push(mapped.tone);
    } else if ((ch >= 'a' && ch <= 'z') || ch === 'ü' || (ch >= '1' && ch <= '5')) {
      baseStr += ch;
      charToneAt.push(0);
    } else {
      return null;
    }
  }

  const memo = new Map<number, ParsedSyllable[] | null>();

  const dfs = (pos: number): ParsedSyllable[] | null => {
    if (pos === baseStr.length) return [];
    if (memo.has(pos)) return memo.get(pos)!;

    for (const syl of SORTED_SYLLABLES) {
      if (!baseStr.startsWith(syl, pos)) continue;

      let endPos = pos + syl.length;
      const tonesInSlice = charToneAt
        .slice(pos, endPos)
        .filter((t) => t >= 1 && t <= 4);
      if (tonesInSlice.length > 1) continue;

      let tone = tonesInSlice.length === 1 ? tonesInSlice[0] : 5;

      if (endPos < baseStr.length && baseStr[endPos] >= '1' && baseStr[endPos] <= '5') {
        tone = parseInt(baseStr[endPos], 10);
        endPos += 1;
      }

      let hasErhua = false;
      if (
        syl !== 'er' &&
        endPos === baseStr.length - 1 &&
        baseStr[endPos] === 'r'
      ) {
        hasErhua = true;
        endPos += 1;
      }

      const rest = dfs(endPos);
      if (rest !== null) {
        const current: ParsedSyllable[] = [{ syllable: syl, tone }];
        if (hasErhua) current.push({ syllable: 'er', tone: 5 });
        const solved = [...current, ...rest];
        memo.set(pos, solved);
        return solved;
      }
    }

    memo.set(pos, null);
    return null;
  };

  return dfs(0);
};

/**
 * Detecta se um texto latino é Pinyin de Mandarim e converte para caracteres chineses equivalentes.
 */
export const tryConvertPinyinToHanzi = (
  plainText: string,
  isMandarinDeckContext: boolean,
  cardContext?: Card | null,
  allowOppositeFaceHanzi = false
): string | null => {
  const normalized = normalizePinyinUnicode(plainText.trim());
  if (!normalized || HANZI_REGEX.test(normalized)) return null;
  if (PORTUGUESE_EXCLUSIVE_DIACRITIC_REGEX.test(normalized)) return null;
  if (SPANISH_EXCLUSIVE_CHAR_REGEX.test(normalized)) return null;

  const hasExclusivePinyinMark = PINYIN_EXCLUSIVE_DIACRITIC_REGEX.test(normalized);
  const hasNumberedPinyin = /\b[a-züv]{1,6}[1-5]\b/i.test(normalized);
  const hasAnyToneVowel = PINYIN_ANY_TONE_VOWEL_REGEX.test(normalized);

  if (!isMandarinDeckContext && !hasExclusivePinyinMark && !hasNumberedPinyin) {
    return null;
  }

  const rawTokens = normalized
    .replace(/[.,!?;:，。！？；：""''"()[\]{}…—–\-/\\]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (rawTokens.length === 0 || rawTokens.length > 30) return null;

  if (!hasAnyToneVowel && !hasNumberedPinyin && cardContext?.phonetic) {
    const stripToAscii = (s: string) =>
      normalizePinyinUnicode(s)
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]/g, '');
    const phonNorm = normalizePinyinUnicode(cardContext.phonetic.trim());
    if (
      (PINYIN_ANY_TONE_VOWEL_REGEX.test(phonNorm) || /\d/.test(phonNorm)) &&
      stripToAscii(normalized) === stripToAscii(phonNorm)
    ) {
      return tryConvertPinyinToHanzi(phonNorm, true, cardContext);
    }
  }

  const lowerCleanWords = rawTokens.map((w) =>
    w.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  );
  if (!hasExclusivePinyinMark && !hasNumberedPinyin) {
    const ptHits = lowerCleanWords.filter((w) => PORTUGUESE_COMMON_WORDS.has(w)).length;
    if (ptHits > 0) return null;

    const hasKnownUntoned = rawTokens.some(
      (t) => !!UNTONED_MANDARIN_WORDS[t.toLowerCase().replace(/['’-]/g, '')]
    );
    const hasTypicalMandarinPhonotactics =
      /\b(zh|ch|sh|q[iu]|x[iu]|j[iu]|z[aoeiu]|c[aoeiu]|nihao|xiexie|zaijian|wo|ni|ta|hao|ma|ba|ne|le|men)\w*/i.test(
        normalized
      );
    if (!hasAnyToneVowel && !hasKnownUntoned && !hasTypicalMandarinPhonotactics) {
      return null;
    }
  }

  const parsedSyllables: ParsedSyllable[] = [];
  for (const token of rawTokens) {
    if (/^\d+$/.test(token)) {
      parsedSyllables.push({ syllable: `__RAW__:${token}`, tone: 1 });
      continue;
    }
    const parsed = parsePinyinWord(token);
    if (!parsed) return null;
    parsedSyllables.push(...parsed);
  }

  if (parsedSyllables.length === 0) return null;

  if (allowOppositeFaceHanzi && cardContext && (hasExclusivePinyinMark || hasNumberedPinyin)) {
    const otherCandidates = [cardContext.front, cardContext.back]
      .filter(Boolean)
      .map((h) => cleanHtmlForSpeech(h))
      .filter((t) => HANZI_REGEX.test(t));

    for (const cand of otherCandidates) {
      const cleanCjk = extractChineseOnlySpeechText(cand);
      const onlyHanziChars = Array.from(cleanCjk).filter((ch) => HANZI_REGEX.test(ch));
      const expectedLen = parsedSyllables.reduce((acc, s) => {
        if (s.syllable.startsWith('__WORD__:')) {
          return acc + Array.from(s.syllable.slice(9)).length;
        }
        return acc + 1;
      }, 0);
      if (onlyHanziChars.length > 0 && onlyHanziChars.length === expectedLen) {
        return cleanCjk;
      }
    }
  }

  return parsedSyllables
    .map((item) => {
      if (item.syllable.startsWith('__WORD__:')) return item.syllable.slice(9);
      if (item.syllable.startsWith('__RAW__:')) return item.syllable.slice(8);
      const chars = PINYIN_SYLLABLE_CHARS[item.syllable];
      if (!chars) return '';
      const charArr = Array.from(chars);
      const idx = Math.min(Math.max((item.tone || 5) - 1, 0), charArr.length - 1);
      return charArr[idx] || charArr[0];
    })
    .join('');
};

/**
 * Quebra uma palavra Pinyin em sílabas preservando exatamente os caracteres originais
 * e identificando o tom de cada sílaba (1..4 ou 5 neutro) via PINYIN_SYLLABLE_CHARS.
 */
const parsePinyinWordToToneSegments = (
  rawWord: string
): PinyinToneSegment[] | null => {
  const display = normalizePinyinUnicode(rawWord);
  if (!display) return null;

  if (/['’-]/.test(display)) {
    const parts = display.split(/(['’-]+)/);
    const segments: PinyinToneSegment[] = [];
    let matchedAny = false;
    for (const part of parts) {
      if (!part) continue;
      if (/^['’-]+$/.test(part)) {
        segments.push({ text: part, tone: 0 });
        continue;
      }
      const parsed = parsePinyinWordToToneSegments(part);
      if (!parsed) return null;
      matchedAny = true;
      segments.push(...parsed);
    }
    return matchedAny ? segments : null;
  }

  let baseStr = '';
  const charToneAt: number[] = [];
  for (let i = 0; i < display.length; i++) {
    const ch = display[i].toLowerCase().replace('v', 'ü');
    const mapped = TONE_VOWEL_MAP[ch];
    if (mapped) {
      baseStr += mapped.base;
      charToneAt.push(mapped.tone);
    } else if ((ch >= 'a' && ch <= 'z') || ch === 'ü' || (ch >= '1' && ch <= '5')) {
      baseStr += ch;
      charToneAt.push(0);
    } else {
      return null;
    }
  }

  const memo = new Map<number, PinyinToneSegment[] | null>();

  const dfs = (pos: number): PinyinToneSegment[] | null => {
    if (pos === baseStr.length) return [];
    if (memo.has(pos)) return memo.get(pos)!;

    for (const syl of SORTED_SYLLABLES) {
      if (!baseStr.startsWith(syl, pos)) continue;

      let endPos = pos + syl.length;
      const tonesInSlice = charToneAt
        .slice(pos, endPos)
        .filter((t) => t >= 1 && t <= 4);
      if (tonesInSlice.length > 1) continue;

      let tone: 1 | 2 | 3 | 4 | 5 =
        tonesInSlice.length === 1 ? (tonesInSlice[0] as 1 | 2 | 3 | 4) : 5;

      if (endPos < baseStr.length && baseStr[endPos] >= '1' && baseStr[endPos] <= '5') {
        tone = parseInt(baseStr[endPos], 10) as 1 | 2 | 3 | 4 | 5;
        endPos += 1;
      }

      // Erhua (ex: zhèr, nàr, yīdiǎnr)
      if (
        syl !== 'er' &&
        endPos === baseStr.length - 1 &&
        baseStr[endPos] === 'r'
      ) {
        endPos += 1;
      }

      const rest = dfs(endPos);
      if (rest !== null) {
        const solved: PinyinToneSegment[] = [
          { text: display.slice(pos, endPos), tone },
          ...rest,
        ];
        memo.set(pos, solved);
        return solved;
      }
    }

    memo.set(pos, null);
    return null;
  };

  return dfs(0);
};

/**
 * Tokeniza qualquer texto Pinyin (com acentos tonais ou números 1-5) em segmentos
 * rotulados com o tom de cada sílaba (1º, 2º, 3º, 4º, 5º neutro ou 0 texto comum).
 */
export const tokenizeColoredPinyin = (
  input?: string | null,
  forceMandarinContext = false
): PinyinToneSegment[] => {
  if (!input) return [];
  if (IPA_SYMBOLS_REGEX.test(input)) return [{ text: input, tone: 0 }];

  const normalized = normalizePinyinUnicode(input);
  const hasExclusivePinyin = PINYIN_EXCLUSIVE_DIACRITIC_REGEX.test(normalized);
  const hasAnyToneVowel = PINYIN_ANY_TONE_VOWEL_REGEX.test(normalized);
  const hasNumberedPinyin = /\b[a-züv]{1,6}[1-5]\b/i.test(normalized);
  const hasPinyinSignal = hasExclusivePinyin || hasAnyToneVowel || hasNumberedPinyin;

  if (!forceMandarinContext && !hasPinyinSignal) {
    return [{ text: input, tone: 0 }];
  }

  const rawTokens = normalized.split(
    /([A-Za-zÀ-ÿĀ-žǍ-ǜǖǘǚǜüÜ1-5'’-]+)/g
  );

  const output: PinyinToneSegment[] = [];
  const pushPlain = (text: string) => {
    if (!text) return;
    const prev = output[output.length - 1];
    if (prev && prev.tone === 0) prev.text += text;
    else output.push({ text, tone: 0 });
  };

  for (const token of rawTokens) {
    if (!token) continue;
    if (
      !/[A-Za-zÀ-ÿĀ-žǍ-ǜǖǘǚǜüÜ]/.test(token) ||
      PORTUGUESE_EXCLUSIVE_DIACRITIC_REGEX.test(token) ||
      SPANISH_EXCLUSIVE_CHAR_REGEX.test(token)
    ) {
      pushPlain(token);
      continue;
    }

    const tokenHasExclusive = PINYIN_EXCLUSIVE_DIACRITIC_REGEX.test(token);
    const tokenHasToneVowel = PINYIN_ANY_TONE_VOWEL_REGEX.test(token);
    const tokenHasNumbered = /[a-züv][1-5]/i.test(token);
    const asciiLower = token
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z]/g, '');

    if (
      !tokenHasExclusive &&
      !tokenHasNumbered &&
      (PORTUGUESE_STRONG_WORDS.has(asciiLower) ||
        (!forceMandarinContext && PORTUGUESE_COMMON_WORDS.has(asciiLower)))
    ) {
      pushPlain(token);
      continue;
    }

    if (!forceMandarinContext && !tokenHasToneVowel && !tokenHasNumbered && !hasExclusivePinyin && !hasNumberedPinyin) {
      pushPlain(token);
      continue;
    }

    const parsed = parsePinyinWordToToneSegments(token);
    if (!parsed) {
      pushPlain(token);
      continue;
    }

    for (const seg of parsed) {
      if (seg.tone === 0) pushPlain(seg.text);
      else output.push(seg);
    }
  }

  return output;
};

/**
 * Aplica classes `.pinyin-tone-1..5` sobre trechos Pinyin inline dentro de HTML de cartões
 * sem alterar tags HTML, Hanzi nem traduções em Português.
 */
export const colorizePinyinInHtml = (html?: string): string => {
  if (!html || typeof document === 'undefined') return html || '';
  const plain = cleanHtmlForSpeech(html);
  const hasCandidate =
    PINYIN_EXCLUSIVE_DIACRITIC_REGEX.test(plain) ||
    /\b[a-züv]{1,6}[1-5]\b/i.test(plain) ||
    (HANZI_REGEX.test(plain) && PINYIN_ANY_TONE_VOWEL_REGEX.test(plain));
  if (!hasCandidate) return html;

  const container = document.createElement('div');
  container.innerHTML = html;

  const textNodes: Text[] = [];
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
  let curr = walker.nextNode();
  while (curr) {
    const parentEl = curr.parentElement;
    if (
      curr.nodeValue &&
      (!parentEl || !parentEl.className.includes('pinyin-tone-'))
    ) {
      textNodes.push(curr as Text);
    }
    curr = walker.nextNode();
  }

  for (const node of textNodes) {
    const raw = node.nodeValue || '';
    const segments = tokenizeColoredPinyin(raw, false);
    if (!segments.some((s) => s.tone > 0)) continue;

    const frag = document.createDocumentFragment();
    for (const seg of segments) {
      if (seg.tone === 0) {
        frag.appendChild(document.createTextNode(seg.text));
      } else {
        const span = document.createElement('span');
        span.className = `pinyin-tone-${seg.tone}`;
        span.textContent = seg.text;
        frag.appendChild(span);
      }
    }
    node.parentNode?.replaceChild(frag, node);
  }

  return container.innerHTML;
};

/**
 * Para Revelação Progressiva na frente: separa Hanzi/texto limpo e Pinyin/fonética
 * (suportando tanto `card.phonetic` quanto Pinyin inline entre parênteses como "你好 (Nǐ hǎo)").
 */
export const extractFrontProgressiveParts = (
  frontHtml?: string,
  cardPhonetic?: string
): FrontProgressiveParts => {
  const rawHtml = frontHtml || '';
  const plainFront = cleanHtmlForSpeech(rawHtml);
  const isHanziFront = HANZI_REGEX.test(plainFront);
  const explicitPhonetic = (cardPhonetic || '').trim();

  let extractedInlinePinyin = '';
  let cleanFrontHtml = rawHtml;

  if (isHanziFront) {
    const inlineMatches: string[] = [];
    const stripParentheticalPinyin = (input: string) =>
      input.replace(/\s*(?:\(([^()<>]+)\)|（([^（）<>]+)）|\[([^\[\]<>]+)\])/g, (full, g1, g2, g3) => {
        const inner = String(g1 || g2 || g3 || '').trim();
        if (!inner || HANZI_REGEX.test(inner)) return full;
        const segs = tokenizeColoredPinyin(inner, true);
        const coloredChars = segs
          .filter((s) => s.tone > 0)
          .reduce((acc, s) => acc + s.text.length, 0);
        const alphaChars = (inner.match(/[A-Za-zÀ-ÿĀ-žǍ-ǜüÜ]/g) || []).length;
        const looksLikePinyin =
          alphaChars > 0 &&
          coloredChars >= alphaChars * 0.7 &&
          (PINYIN_ANY_TONE_VOWEL_REGEX.test(inner) ||
            /\b[a-züv]{1,6}[1-5]\b/i.test(inner) ||
            segs.some((s) => s.tone >= 1 && s.tone <= 5));
        if (looksLikePinyin) {
          inlineMatches.push(inner);
          return '';
        }
        return full;
      });

    const stripped = stripParentheticalPinyin(rawHtml).replace(/\s{2,}/g, ' ').trim();
    if (inlineMatches.length > 0 && cleanHtmlForSpeech(stripped)) {
      extractedInlinePinyin = inlineMatches.join(' · ');
      cleanFrontHtml = stripped;
    }
  }

  const effectivePhonetic = explicitPhonetic || extractedInlinePinyin;
  return {
    cleanFrontHtml: cleanFrontHtml || rawHtml,
    effectivePhonetic,
    hasPhoneticLayer: Boolean(effectivePhonetic),
    isHanziFront,
  };
};

export type SpeechCardFace = 'front' | 'back';

/**
 * Resolve o texto e detecta o idioma ESTRITAMENTE com base no lado visível atual,
 * nunca vazando o conteúdo do outro lado do cartão.
 */
export const resolveSpeechPayload = (
  htmlContent: string | undefined,
  deck?: Deck | null,
  card?: Card | null,
  face?: SpeechCardFace
): { text: string; lang: string } | null => {
  const plainText = cleanHtmlForSpeech(htmlContent);
  if (!plainText) return null;

  const effectiveDeckLang = resolveEffectiveDeckLang(deck);
  const deckBaseLang = effectiveDeckLang.toLowerCase().split('-')[0];
  const isMandarinDeck = deckBaseLang === 'zh';

  const cardFrontPlain = card?.front ? cleanHtmlForSpeech(card.front) : '';
  const cardBackPlain = card?.back ? cleanHtmlForSpeech(card.back) : '';

  const isFrontSideOfCard =
    face === 'front'
      ? true
      : face === 'back'
      ? false
      : Boolean(cardFrontPlain && cardFrontPlain === plainText && cardBackPlain !== plainText);

  const isBackSideOfCard =
    face === 'back'
      ? true
      : face === 'front'
      ? false
      : Boolean(cardBackPlain && cardBackPlain === plainText && cardFrontPlain !== plainText);

  const oppositeFacePlain = isBackSideOfCard
    ? cardFrontPlain
    : isFrontSideOfCard
    ? cardBackPlain
    : '';
  const oppositeHasHanzi = Boolean(oppositeFacePlain && HANZI_REGEX.test(oppositeFacePlain));

  // 1. Japonês (Kana presente ou baralho configurado para Japonês com Kanji)
  if (KANA_REGEX.test(plainText)) {
    return { text: enhanceTextForNaturalIntonation(plainText, 'ja-JP'), lang: 'ja-JP' };
  }
  if (deckBaseLang === 'ja' && HANZI_REGEX.test(plainText)) {
    return { text: enhanceTextForNaturalIntonation(plainText, 'ja-JP'), lang: 'ja-JP' };
  }

  // 2. Coreano (Hangul)
  if (HANGUL_REGEX.test(plainText)) {
    return { text: enhanceTextForNaturalIntonation(plainText, 'ko-KR'), lang: 'ko-KR' };
  }

  // 3. Chinês / Mandarim com Hanzi presente no texto deste lado
  if (HANZI_REGEX.test(plainText)) {
    const targetZhLang =
      effectiveDeckLang.toLowerCase() === 'zh-tw' ? 'zh-TW' : 'zh-CN';
    const chineseText = extractChineseOnlySpeechText(plainText);
    return { text: chineseText, lang: targetZhLang };
  }

  // 4. Pinyin (com tons exclusivos ou em baralho de Mandarim)
  // Se o lado OPOSTO já contém Hanzi, este lado latino é a tradução (ex: "chá", "pai", "sala")
  // — nunca converter tradução em PT para Hanzi nem puxar o Hanzi da frente!
  const hasExclusivePinyinOrNumbered =
    PINYIN_EXCLUSIVE_DIACRITIC_REGEX.test(plainText) ||
    /\b[a-züv]{1,6}[1-5]\b/i.test(plainText);

  if (!oppositeHasHanzi || hasExclusivePinyinOrNumbered) {
    const convertedHanzi = tryConvertPinyinToHanzi(
      plainText,
      isMandarinDeck && !oppositeHasHanzi,
      oppositeHasHanzi ? null : card,
      false
    );
    if (convertedHanzi) {
      const targetZhLang =
        effectiveDeckLang.toLowerCase() === 'zh-tw' ? 'zh-TW' : 'zh-CN';
      return { text: convertedHanzi, lang: targetZhLang };
    }
  }

  const mainTextWithoutParens =
    plainText
      .replace(/\([^()\n]*\)|\[[^\]\n]*\]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim() || plainText;

  const ptScore = scoreTextAsPortuguese(mainTextWithoutParens);
  const enScore = scoreTextAsEnglish(mainTextWithoutParens);

  // 5. Baralhos CJK (Mandarim/Japonês/Coreano) quando o lado atual é tradução em alfabeto latino
  if (/^(zh|ja|ko)$/i.test(deckBaseLang)) {
    if (
      !PORTUGUESE_EXCLUSIVE_DIACRITIC_REGEX.test(mainTextWithoutParens) &&
      enScore >= 3 &&
      enScore > ptScore
    ) {
      return { text: enhanceTextForNaturalIntonation(plainText, 'en-US'), lang: 'en-US' };
    }
    return { text: enhanceTextForNaturalIntonation(plainText, 'pt-BR'), lang: 'pt-BR' };
  }

  // 6. Baralhos ocidentais estrangeiros (Inglês, Espanhol, Francês, Alemão)
  if (deckBaseLang !== 'pt') {
    const targetFace = card ? resolveAutoPlayFace(card, deck) : 'front';

    if (PORTUGUESE_EXCLUSIVE_DIACRITIC_REGEX.test(mainTextWithoutParens)) {
      return { text: enhanceTextForNaturalIntonation(plainText, 'pt-BR'), lang: 'pt-BR' };
    }

    // Lado da frente em cartão reversível (PT -> idioma-alvo)
    if (isFrontSideOfCard && targetFace === 'back') {
      return { text: enhanceTextForNaturalIntonation(plainText, 'pt-BR'), lang: 'pt-BR' };
    }

    // Lado do verso quando a frente é o idioma-alvo:
    // Mantém o idioma-alvo apenas se o verso também estiver claramente nele (ex: definição EN->EN);
    // caso contrário lê como tradução em pt-BR (ex: "Livro", "Casa", "Gato", "Água").
    if (isBackSideOfCard && targetFace === 'front') {
      const isClearlyTargetForeignBack =
        deckBaseLang === 'en'
          ? enScore >= 2 && enScore > ptScore
          : !isUnmistakablyPortugueseTranslation(mainTextWithoutParens) && ptScore === 0 && (
              SPANISH_EXCLUSIVE_CHAR_REGEX.test(mainTextWithoutParens) ||
              mainTextWithoutParens
                .toLowerCase()
                .split(/\s+/)
                .some((w) => FOREIGN_STOPWORDS.has(w.replace(/[^a-z']/g, '')))
            );

      if (!isClearlyTargetForeignBack) {
        return { text: enhanceTextForNaturalIntonation(plainText, 'pt-BR'), lang: 'pt-BR' };
      }
    }
  } else {
    // Baralho em Português ou 'auto' resolvido para pt-BR: detecta frases claramente em Inglês
    if (
      !PORTUGUESE_EXCLUSIVE_DIACRITIC_REGEX.test(mainTextWithoutParens) &&
      enScore >= 3 &&
      enScore > ptScore
    ) {
      return { text: enhanceTextForNaturalIntonation(plainText, 'en-US'), lang: 'en-US' };
    }
  }

  return {
    text: enhanceTextForNaturalIntonation(plainText, effectiveDeckLang),
    lang: effectiveDeckLang,
  };
};

// ============================================================================
// DIVISOR PROSÓDICO DE FRASES LONGAS (Sem cortes em cartões extensos)
// ============================================================================

export const splitTextIntoSpeechChunks = (
  text: string,
  maxLen = 195
): string[] => {
  const trimmed = text.trim();
  if (!trimmed) return [];
  if (trimmed.length <= maxLen) return [trimmed];

  const rawSentences =
    trimmed.match(/[^.!?…;！？。]+(?:[.!?…;！？。]+['"”’)]*|$)/g) || [trimmed];

  const chunks: string[] = [];
  let buffer = '';

  const pushOrSplitClause = (segment: string) => {
    const seg = segment.trim();
    if (!seg) return;
    if (seg.length <= maxLen) {
      chunks.push(seg);
      return;
    }

    const clauses = seg.match(/[^,:—–，、]+(?:[,:—–，、]+|$)/g) || [seg];
    let subBuf = '';
    for (const cl of clauses) {
      const cleanClause = cl.trim();
      if (!cleanClause) continue;
      if (subBuf && `${subBuf} ${cleanClause}`.length <= maxLen) {
        subBuf = `${subBuf} ${cleanClause}`;
      } else {
        if (subBuf) chunks.push(subBuf);
        if (cleanClause.length <= maxLen) {
          subBuf = cleanClause;
        } else {
          const words = cleanClause.split(/\s+/);
          let wBuf = '';
          for (const w of words) {
            if (wBuf && `${wBuf} ${w}`.length > maxLen) {
              chunks.push(wBuf);
              wBuf = w;
            } else {
              wBuf = wBuf ? `${wBuf} ${w}` : w;
            }
          }
          subBuf = wBuf;
        }
      }
    }
    if (subBuf) chunks.push(subBuf);
  };

  for (const sent of rawSentences) {
    const s = sent.trim();
    if (!s) continue;
    if (buffer && `${buffer} ${s}`.length <= maxLen) {
      buffer = `${buffer} ${s}`;
    } else {
      if (buffer) pushOrSplitClause(buffer);
      if (s.length <= maxLen) {
        buffer = s;
      } else {
        buffer = '';
        pushOrSplitClause(s);
      }
    }
  }
  if (buffer) pushOrSplitClause(buffer);

  return chunks.length > 0 ? chunks : [trimmed.slice(0, maxLen)];
};

// ============================================================================
// GERENCIADOR DE VOZES NEURAIS SEM REPETIÇÃO E COM VOZ FIXA POR IDIOMA
// - Português, Inglês, Espanhol, Francês, Alemão: usa a voz Neural/Online de alta
//   qualidade do navegador (ex: Natural/Neural/Google remota), penalizando as vozes
//   robóticas SAPI5 locais do Windows (Maria, David, Zira, Helena) e SEM watchdog
//   curto para jamais disparar duas vozes ao mesmo tempo.
// - Mandarim (zh-CN / zh-TW): mantém o fluxo neural dedicado que já funciona perfeitamente.
// - Trava a mesma voz escolhida em cache por idioma para nunca trocar de voz entre cartões.
// ============================================================================

let cachedVoices: SpeechSynthesisVoice[] = [];
const lockedVoiceByLang = new Map<string, SpeechSynthesisVoice>();
let activeUtterance: SpeechSynthesisUtterance | null = null;
let activeAudioEl: HTMLAudioElement | null = null;
let pendingSpeakTimer: ReturnType<typeof setTimeout> | null = null;
let isSessionActive = false;
let currentPlayToken = 0;
let activePlaySig = '';
let lastAutoTriggerSig = '';
let lastAutoTriggerAt = 0;

// Vozes SAPI5 / OneCore robóticas antigas do Windows/Linux (entonação metálica)
const LEGACY_ROBOTIC_VOICE_PATTERNS = [
  'desktop',
  'espeak',
  'festival',
  'mbrola',
  'microsoft maria',
  'microsoft daniel',
  'microsoft helia',
  'microsoft david',
  'microsoft zira',
  'microsoft mark',
  'microsoft hazel',
  'microsoft george',
  'microsoft susan',
  'microsoft richard',
  'microsoft linda',
  'microsoft james',
  'microsoft catherine',
  'microsoft helena',
  'microsoft laura',
  'microsoft pablo',
  'microsoft sabina',
  'microsoft raul',
  'microsoft huihui',
  'microsoft kangkang',
  'microsoft yaoyao',
  'microsoft hanhan',
  'microsoft haruka',
  'microsoft ichiro',
  'microsoft ayumi',
  'microsoft heami',
  'microsoft hortense',
  'microsoft julie',
  'microsoft paul',
  'microsoft hedvig',
  'microsoft katja',
  'microsoft stefan',
];

// Vozes genuinamente Neurais / Naturais de alta qualidade e entonação humana
const NEURAL_HIGH_QUALITY_PATTERNS = [
  'natural',
  'neural',
  'wavenet',
  'siri',
  'premium',
  'enhanced',
  // Português Neural (Edge / Azure)
  'francisca',
  'antonio',
  'thalita',
  'raquel',
  'duarte',
  // Inglês Neural (Edge / Azure)
  'aria',
  'jenny',
  'guy',
  'ava',
  'andrew',
  'emma',
  'brian',
  'christopher',
  'michelle',
  'steffan',
  'sonia',
  'ryan',
  'libby',
  'maisie',
  // Espanhol Neural (Edge / Azure)
  'elvira',
  'alvaro',
  'dalia',
  'jorge',
  'paloma',
  'alonso',
  'elena',
  'tomas',
  'salome',
  'gonzalo',
  // Mandarim Neural (Edge / Azure)
  'xiaoxiao',
  'yunxi',
  'xiaoyi',
  'yunjian',
];

const refreshVoices = (): SpeechSynthesisVoice[] => {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const list = window.speechSynthesis.getVoices();
  if (list && list.length > 0) {
    if (list.length !== cachedVoices.length) {
      lockedVoiceByLang.clear();
    }
    cachedVoices = list;
  }
  return cachedVoices;
};

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  refreshVoices();
  if (typeof window.speechSynthesis.addEventListener === 'function') {
    window.speechSynthesis.addEventListener('voiceschanged', refreshVoices);
  } else {
    window.speechSynthesis.onvoiceschanged = refreshVoices;
  }
}

/**
 * Aguarda até 350ms caso getVoices() ainda esteja vazio logo após recarregar a página,
 * garantindo que até o 1º cartão já pegue a voz neural boa em vez da voz padrão robótica do SO.
 */
const ensureVoicesReady = (
  callback: (voices: SpeechSynthesisVoice[]) => void
): void => {
  const immediate = refreshVoices();
  if (immediate.length > 0) {
    callback(immediate);
    return;
  }
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    callback([]);
    return;
  }

  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    callback(refreshVoices());
  };

  const timer = setTimeout(finish, 350);
  const onVoices = () => {
    clearTimeout(timer);
    if (typeof window.speechSynthesis.removeEventListener === 'function') {
      window.speechSynthesis.removeEventListener('voiceschanged', onVoices);
    }
    finish();
  };

  if (typeof window.speechSynthesis.addEventListener === 'function') {
    window.speechSynthesis.addEventListener('voiceschanged', onVoices);
  }
};

const isCantoneseVoice = (v: SpeechSynthesisVoice): boolean => {
  const lang = (v.lang || '').toLowerCase();
  const name = (v.name || '').toLowerCase();
  return (
    lang.includes('hk') ||
    lang.includes('mo') ||
    lang.startsWith('yue') ||
    name.includes('cantonese') ||
    name.includes('sin-ji') ||
    name.includes('sinji') ||
    name.includes('tracy') ||
    name.includes('粵') ||
    name.includes('粤')
  );
};

const isLegacyRoboticVoice = (v: SpeechSynthesisVoice): boolean => {
  const name = (v.name || '').toLowerCase();
  if (LEGACY_ROBOTIC_VOICE_PATTERNS.some((p) => name.includes(p))) {
    return true;
  }
  if (
    name.startsWith('microsoft ') &&
    v.localService &&
    !name.includes('natural') &&
    !name.includes('neural') &&
    !name.includes('online')
  ) {
    return true;
  }
  return false;
};

const isHighQualityBrowserVoice = (v: SpeechSynthesisVoice): boolean => {
  if (isLegacyRoboticVoice(v)) return false;
  const name = (v.name || '').toLowerCase();
  if (NEURAL_HIGH_QUALITY_PATTERNS.some((p) => name.includes(p))) {
    return true;
  }
  if ((name.includes('google') || name.includes('online')) && !v.localService) {
    return true;
  }
  return false;
};

export const selectBestVoice = (
  targetLang: string
): { voice: SpeechSynthesisVoice | null; isHighQuality: boolean } => {
  const voices = refreshVoices();
  if (!voices.length) return { voice: null, isHighQuality: false };

  const normalizedTarget = targetLang.toLowerCase().replace('_', '-');
  const cachedLocked = lockedVoiceByLang.get(normalizedTarget);
  if (cachedLocked && voices.includes(cachedLocked)) {
    return {
      voice: cachedLocked,
      isHighQuality: isHighQualityBrowserVoice(cachedLocked),
    };
  }

  const baseLang = normalizedTarget.split('-')[0];

  const candidates = voices.filter((v) => {
    const vLang = (v.lang || '').toLowerCase().replace('_', '-');
    if (baseLang === 'zh') {
      if (isCantoneseVoice(v)) return false;
      return vLang.startsWith('zh') || vLang.startsWith('cmn');
    }
    return vLang.startsWith(baseLang);
  });

  if (candidates.length === 0) return { voice: null, isHighQuality: false };

  const scored = candidates.map((v) => {
    const vLang = (v.lang || '').toLowerCase().replace('_', '-');
    const name = (v.name || '').toLowerCase();
    const highQuality = isHighQualityBrowserVoice(v);
    const robotic = isLegacyRoboticVoice(v);
    let score = 0;

    // 1. Correspondência de região (pt-BR vs pt-PT, en-US vs en-GB, es-ES vs es-MX)
    if (vLang === normalizedTarget) score += 100;
    else if (
      normalizedTarget === 'zh-cn' &&
      (vLang.includes('cn') || vLang.includes('hans'))
    ) {
      score += 95;
    } else if (
      normalizedTarget === 'zh-tw' &&
      (vLang.includes('tw') || vLang.includes('hant'))
    ) {
      score += 95;
    } else if (
      normalizedTarget === 'es-mx' &&
      (vLang.includes('mx') || vLang.includes('us') || vLang.includes('419') || vLang.includes('ar') || vLang.includes('co'))
    ) {
      score += 90;
    } else if (vLang.startsWith(baseLang)) {
      score += 45;
    }

    // 2. Prioridade máxima para vozes Neurais / Naturais / Online de alta entonação
    if (name.includes('natural') || name.includes('neural')) {
      score += 180;
    } else if (highQuality && name.includes('google')) {
      score += 150;
    } else if (highQuality) {
      score += 135;
    } else if (!v.localService) {
      score += 90;
    }

    // 3. Penalidade forte nas vozes SAPI5 robóticas locais do Windows (Maria, David, Zira, Helena...)
    if (robotic) {
      score -= 160;
    }

    return { voice: v, score, highQuality };
  });

  scored.sort((a, b) => b.score - a.score);
  const best = scored[0];
  lockedVoiceByLang.set(normalizedTarget, best.voice);

  return {
    voice: best.voice,
    isHighQuality: best.highQuality,
  };
};

const disposeAudioElement = (el: HTMLAudioElement | null): void => {
  if (!el) return;
  el.onplaying = null;
  el.onended = null;
  el.onerror = null;
  el.onloadedmetadata = null;
  try {
    el.pause();
    el.removeAttribute('src');
  } catch {}
};

export const stopActiveSpeech = (): void => {
  currentPlayToken += 1;
  isSessionActive = false;
  activePlaySig = '';

  if (pendingSpeakTimer) {
    clearTimeout(pendingSpeakTimer);
    pendingSpeakTimer = null;
  }

  if (activeAudioEl) {
    const el = activeAudioEl;
    activeAudioEl = null;
    disposeAudioElement(el);
  }

  if (activeUtterance) {
    activeUtterance.onstart = null;
    activeUtterance.onend = null;
    activeUtterance.onerror = null;
    activeUtterance = null;
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {}
  }
};

export const isCurrentlySpeaking = (): boolean => {
  if (isSessionActive) return true;
  const synthBusy =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    window.speechSynthesis.speaking;
  const audioBusy = Boolean(activeAudioEl && !activeAudioEl.paused);
  return synthBusy || audioBusy;
};

const resolveCanonicalGtxLang = (lang: string): string => {
  const norm = lang.toLowerCase().replace('_', '-');
  if (norm === 'pt-pt') return 'pt-PT';
  if (norm.startsWith('pt')) return 'pt';
  if (norm === 'en-gb' || norm === 'en-uk') return 'en-GB';
  if (norm.startsWith('en')) return 'en';
  if (norm === 'es-mx' || norm === 'es-419' || norm === 'es-us') return 'es-US';
  if (norm.startsWith('es')) return 'es';
  if (norm === 'zh-tw' || norm === 'zh-hk') return 'zh-TW';
  if (norm.startsWith('zh')) return 'zh-CN';
  if (norm.startsWith('fr')) return 'fr';
  if (norm.startsWith('de')) return 'de';
  if (norm.startsWith('ja')) return 'ja';
  if (norm.startsWith('ko')) return 'ko';
  return lang;
};

const buildCloudNeuralUrls = (chunkText: string, lang: string): string[] => {
  const encoded = encodeURIComponent(chunkText);
  const tl = resolveCanonicalGtxLang(lang);
  const urls: string[] = [
    `https://translate.googleapis.com/translate_tts?client=gtx&ie=UTF-8&tl=${encodeURIComponent(
      tl
    )}&q=${encoded}`,
  ];

  if (tl.toLowerCase().startsWith('zh')) {
    urls.push(`https://dict.youdao.com/dictvoice?le=zh&type=2&audio=${encoded}`);
  }

  return urls;
};

const createConfiguredAudio = (url: string, rate: number): HTMLAudioElement => {
  const audio = document.createElement('audio');
  audio.setAttribute('referrerpolicy', 'no-referrer');
  audio.preload = 'auto';
  (audio as any).preservesPitch = true;
  (audio as any).mozPreservesPitch = true;
  (audio as any).webkitPreservesPitch = true;
  audio.src = url;
  audio.playbackRate = rate;
  audio.onloadedmetadata = () => {
    audio.playbackRate = rate;
  };
  return audio;
};

const playViaCloudNeural = (
  fullText: string,
  lang: string,
  rate: number,
  token: number,
  onStart: () => void,
  onEnd: () => void,
  onAllFailed: () => void
): void => {
  const chunks = splitTextIntoSpeechChunks(fullText, 195);
  if (chunks.length === 0) {
    onEnd();
    return;
  }

  let anyChunkPlayed = false;

  const playChunkAt = (chunkIdx: number) => {
    if (token !== currentPlayToken) return;
    if (chunkIdx >= chunks.length) {
      activeAudioEl = null;
      onEnd();
      return;
    }

    const urls = buildCloudNeuralUrls(chunks[chunkIdx], lang);
    let urlIdx = 0;

    const tryCandidateUrl = () => {
      if (token !== currentPlayToken) return;
      if (urlIdx >= urls.length) {
        activeAudioEl = null;
        if (!anyChunkPlayed) {
          onAllFailed();
        } else {
          onEnd();
        }
        return;
      }

      const url = urls[urlIdx++];
      const audio = createConfiguredAudio(url, rate);
      activeAudioEl = audio;

      let startedThisAttempt = false;
      let finishedThisAttempt = false;

      const finishOnce = (action: 'next_chunk' | 'retry_url') => {
        if (finishedThisAttempt || token !== currentPlayToken) return;
        finishedThisAttempt = true;
        if (activeAudioEl === audio) activeAudioEl = null;
        disposeAudioElement(audio);
        if (action === 'next_chunk') {
          playChunkAt(chunkIdx + 1);
        } else {
          tryCandidateUrl();
        }
      };

      audio.onplaying = () => {
        if (token !== currentPlayToken || finishedThisAttempt) return;
        if (!startedThisAttempt) {
          startedThisAttempt = true;
          if (!anyChunkPlayed) {
            anyChunkPlayed = true;
            onStart();
          }
        }
      };

      audio.onended = () => {
        finishOnce('next_chunk');
      };

      audio.onerror = () => {
        if (!startedThisAttempt) {
          finishOnce('retry_url');
        } else {
          finishOnce('next_chunk');
        }
      };

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          if (!startedThisAttempt) {
            finishOnce('retry_url');
          }
        });
      }
    };

    tryCandidateUrl();
  };

  playChunkAt(0);
};

/**
 * Reproduz via Web Speech API usando a voz neural selecionada, SEM timer watchdog concorrente
 * (para nunca interromper frases maiores nem tocar duas vozes seguidas).
 */
const speakViaWebSpeechSingle = (
  text: string,
  lang: string,
  voice: SpeechSynthesisVoice | null,
  rate: number,
  token: number,
  wasBusyBefore: boolean,
  onStart: () => void,
  onEnd: () => void,
  onRealErrorFallback?: () => void
): void => {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    if (onRealErrorFallback) onRealErrorFallback();
    else onEnd();
    return;
  }

  const launchUtterance = () => {
    if (token !== currentPlayToken) return;

    const utterance = new SpeechSynthesisUtterance(text);
    activeUtterance = utterance;
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang || lang;
    } else {
      utterance.lang = lang;
    }
    utterance.rate = rate;

    let hasStarted = false;
    let settled = false;

    const cleanup = () => {
      if (activeUtterance === utterance) {
        activeUtterance.onstart = null;
        activeUtterance.onend = null;
        activeUtterance.onerror = null;
        activeUtterance = null;
      }
    };

    utterance.onstart = () => {
      if (token !== currentPlayToken || settled) return;
      hasStarted = true;
      onStart();
    };

    utterance.onend = () => {
      if (token !== currentPlayToken || settled) return;
      settled = true;
      cleanup();
      onEnd();
    };

    utterance.onerror = (ev) => {
      if (token !== currentPlayToken || settled) return;
      settled = true;
      cleanup();
      if (ev.error === 'canceled' || ev.error === 'interrupted') {
        onEnd();
        return;
      }
      if (!hasStarted && onRealErrorFallback) {
        onRealErrorFallback();
      } else {
        onEnd();
      }
    };

    onStart();
    window.speechSynthesis.speak(utterance);
  };

  // Só aguarda um pequeno intervalo se realmente cancelou uma fala em andamento (evita bug do Chromium)
  if (wasBusyBefore) {
    pendingSpeakTimer = setTimeout(() => {
      pendingSpeakTimer = null;
      launchUtterance();
    }, 55);
  } else {
    launchUtterance();
  }
};

export interface SpeakOptions {
  htmlContent?: string;
  deck?: Deck | null;
  card?: Card | null;
  face?: SpeechCardFace;
  rate?: number;
  forcePlay?: boolean;
  onStateChange?: (speaking: boolean) => void;
  onMessage?: (msg: string, type: 'info' | 'error') => void;
}

export const speakSmartCardText = ({
  htmlContent,
  deck,
  card,
  face,
  rate = 1.0,
  forcePlay = false,
  onStateChange,
  onMessage,
}: SpeakOptions): void => {
  if (typeof window === 'undefined') return;

  const wasSpeakingBefore =
    isCurrentlySpeaking() ||
    ('speechSynthesis' in window &&
      (window.speechSynthesis.speaking || window.speechSynthesis.pending));

  const payload = resolveSpeechPayload(htmlContent, deck, card, face);
  if (!payload || !payload.text) {
    stopActiveSpeech();
    onStateChange?.(false);
    if (!forcePlay) {
      onMessage?.('Nenhum texto disponível para leitura neste lado.', 'info');
    }
    return;
  }

  const { text, lang } = payload;
  const sig = `${face || 'any'}::${lang}::${text}`;

  // Só funciona como toggle de pausa se o MESMO lado/texto já estiver tocando;
  // se for outro lado (ex: virou para o verso), cancela o anterior e fala o lado novo imediatamente.
  if (!forcePlay && wasSpeakingBefore && activePlaySig === sig) {
    stopActiveSpeech();
    onStateChange?.(false);
    return;
  }

  // Evita disparos automáticos duplicados do mesmo cartão em < 250ms
  const now = Date.now();
  if (
    forcePlay &&
    isSessionActive &&
    sig === lastAutoTriggerSig &&
    now - lastAutoTriggerAt < 250
  ) {
    return;
  }

  stopActiveSpeech();
  lastAutoTriggerSig = sig;
  lastAutoTriggerAt = now;

  const token = ++currentPlayToken;
  activePlaySig = sig;
  isSessionActive = true;

  const handleStart = () => {
    if (token === currentPlayToken) {
      isSessionActive = true;
      onStateChange?.(true);
    }
  };

  const handleEnd = () => {
    if (token === currentPlayToken) {
      isSessionActive = false;
      activePlaySig = '';
      onStateChange?.(false);
    }
  };

  const isMandarin = lang.toLowerCase().startsWith('zh');

  ensureVoicesReady(() => {
    if (token !== currentPlayToken) return;

    const { voice, isHighQuality } = selectBestVoice(lang);

    // 1. Mandarim: preserva exatamente o fluxo que já funciona perfeitamente
    if (isMandarin && (!voice || !isHighQuality)) {
      playViaCloudNeural(text, lang, rate, token, handleStart, handleEnd, () => {
        if (voice) {
          speakViaWebSpeechSingle(
            text,
            lang,
            voice,
            rate,
            token,
            false,
            handleStart,
            handleEnd
          );
        } else {
          handleEnd();
        }
      });
      return;
    }

    // 2. Português, Inglês, Espanhol e demais idiomas quando o navegador tem voz instalada
    // (priorizando fortemente a voz Neural/Online boa sobre as SAPI5 robóticas do Windows, SEM watchdog!)
    if (voice) {
      speakViaWebSpeechSingle(
        text,
        lang,
        voice,
        rate,
        token,
        wasSpeakingBefore,
        handleStart,
        handleEnd,
        () => {
          playViaCloudNeural(text, lang, rate, token, handleStart, handleEnd, () => {
            handleEnd();
          });
        }
      );
      return;
    }

    // 3. Caso nenhuma voz explícita tenha sido listada em getVoices(), tenta nuvem e depois síntese direta sem exibir alerta falso
    playViaCloudNeural(text, lang, rate, token, handleStart, handleEnd, () => {
      speakViaWebSpeechSingle(
        text,
        lang,
        null,
        rate,
        token,
        wasSpeakingBefore,
        handleStart,
        handleEnd
      );
    });
  });
};
