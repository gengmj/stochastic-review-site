"""人工精选录音主线；校验引用后生成 JSON 与可独立使用的复习清单。"""
from pathlib import Path
import json

ROOT = Path(__file__).parent
CONTENT = ROOT/'dist/content'

# 时间是录音定位；P1及P0原型表示方法迁移，并非声称老师逐题讲过。
MODULES = [
    ('audio-m1-markov', '压轴最固定：马尔科夫链全套（建模→转移图→分类→平稳→遍历/极限＋多时刻概率）',
     ['14:49–18:53', '22:54–28:50', '36:14–36:35'],
     '录音总结将最后大题锁定在马氏链：一步矩阵、状态图、常返/瞬态/周期分类、平稳与极限分布；换球精讲补齐多时刻联合概率。',
     ['markov-model', 'transition', 'classes', 'stationary-dist', 'limits']),
    ('audio-m2-ch34', '倒数第二大题高频：第3、4章合考（平稳性＋均方连/导/积＋遍历性）',
     ['22:24–22:47', '36:38–37:11'],
     '第三、四章结合是录音反复强调的综合主线：先求均值与相关，再判断宽/严平稳、均方性质和均值/相关遍历；倒数第二大题优先按此准备。',
     ['stationarity', 'ms-continuity', 'ms-derivative', 'ms-integral', 'ergodic']),
    ('audio-m3-poisson', '录音精讲难点与大题：泊松过程（独立增量、灯泡条件二项、指数混合与随机电报）',
     ['01:58–06:23', '28:51–35:31', '37:12–37:22'],
     '05:07点名指数混合泊松是选择题最难一题；灯泡近7分钟精讲状态转独立增量、到达事件与条件二项，34:22再次强调条件事件翻译。',
     ['poisson', 'poisson-condition', 'arrival', 'random-sum']),
    ('audio-m4-wiener-normal', '录音点名易错坑：维纳与正态过程（协方差矩阵、滑动定长 vs 固定起点增量、分布变换）',
     ['06:25–07:09', '13:23–14:45', '18:54–19:49', '37:12–37:25'],
     '13:37提醒一定注意：滑动定长增量平稳但均方不可导，固定起点增量方差随t增长、不平稳；06:25及18:54提醒核对正态参数与协方差矩阵。',
     ['wiener', 'overlap', 'increments', 'gaussian', 'transform']),
    ('audio-m5-ms', '客观题重灾区：均方收敛、连续、可导、可积判据辨析',
     ['08:37–13:17', '20:01–20:46'],
     '均方收敛、连续、可导、可积要分开；正态标签不能保证可积。小概率大取值必须算二阶误差：2024填空3的L²极限为1，误差趋0。',
     ['convergence', 'ms-continuity', 'ms-derivative', 'ms-integral']),
    ('audio-m6-foundation', '开篇必拿基础分：全期望联立、独立与互协方差/互相关、数字特征',
     ['00:00–01:55', '07:13–08:32', '37:25–37:32'],
     '开篇提醒概率基础也考：条件均值换成随机变量再取期望联立；独立推出零互协方差，非零均值时互相关不一定为0，数字特征与分布须会求。',
     ['conditional', 'moments', 'covariance', 'process-moments', 'fdd']),
]

# (题ID, 音频highlight后缀列表, 逐题定位/易错点)。每题只归一个主模块。
CURATION = [
    (0, 'P0', [
        ('exam2024-选择-9', ['markov-reachability'], '录音原题：可达看某个多步概率为正，不要求一步有边；C项排版歧义按定义核对。'),
        ('exam2024-选择-10', ['finite-positive-chain'], '录音原题：有限全正矩阵先判不可约和周期1，再说全正常返、唯一平稳及极限。'),
        ('exam2024-计算-5', ['urn-model', 'markov-joint'], '录音精讲：换球列状态与抽色事件，联合概率必须乘超几何初始概率及P²对应元素。'),
        ('exam2025-计算-5', ['final-priorities', 'markov-reachability'], '压轴直接原型：吸收链先分闭类与瞬态，再区分平稳族、初态相关极限与全链遍历；与ch5-24同矩阵只选此ID。'),
        ('exam2023-计算-6', ['final-priorities', 'finite-positive-chain'], '压轴直接原型：多闭类的平稳分布为各闭类平稳分布的凸组合，不能硬套唯一π。'),
        ('ch5-15', ['urn-model', 'markov-joint'], '换球直接原型：教材每盒2球、真题每盒3球，模型参数不同，不能照抄真题矩阵。'),
        ('ch5-6', ['urn-model', 'markov-joint'], '建模直接原型：天气状态顺序固定，给定初态不再乘初始概率，多步用矩阵乘法。'),
        ('ch5-8', ['markov-joint'], '多时刻直接原型：第3次对第1次只有2步，对第0次才3步；四人与真题三人版分清。'),
    ]),
    (0, 'P1', [
        ('exam2022-计算-5', ['markov-reachability', 'final-priorities'], '跨年迁移：七状态链先找两个闭类，再用返回步数gcd分周期3与周期1。'),
        ('exam2025-填空-7', ['markov-joint'], '跨年迁移：三人传球求P³对角元，计数路径时不能沿用四人参数。'),
        ('exam2021-计算-6', ['markov-reachability', 'final-priorities'], '跨年迁移：互通但非闭的类为瞬态；唯一平稳不意味着全状态都遍历。'),
        ('exam2020-综合-5', ['markov-joint', 'urn-model'], '跨年迁移：天气链的指定日期联合事件分段乘P²，第四天要按相隔4步。'),
        ('selected-ch5-3', ['final-priorities'], '精选迁移：独立新增量保证马氏性，但分布随n变化时转移非齐次，不能硬写固定P。'),
    ]),
    (1, 'P0', [
        ('exam2024-计算-4', ['chapter34-link'], '录音原题：先算矩再判断；原题第一问实际求导数过程的矩，不能改答原过程或擅加高斯条件。'),
        ('exam2025-计算-4', ['chapter34-link', 'final-priorities'], '综合直接原型：随机直流项在时间平均中保留；宽平稳不自动均值遍历。'),
    ]),
    (1, 'P1', [
        ('exam2022-计算-4', ['chapter34-link'], '跨年迁移：三角过程从m、R一路证明均方连导积及均值遍历，写出L²误差。'),
        ('exam2023-计算-5', ['chapter34-link', 'final-priorities'], '跨年迁移：均值遍历与相关遍历分开；随机振幅平方保留，注意非零频率和参考系数勘误。'),
        ('exam2020-计算-4', ['chapter34-link', 'wiener-moments'], '跨年迁移：时间变换W(e^t)才构成平稳OU，积分分布需算二重协方差积分。'),
        ('exam2020-计算-5', ['chapter34-link', 'ms-regularity'], '跨年迁移：指数相关在原点有尖点，叠加光滑正弦仍均方不可导，但均值可遍历。'),
        ('selected-ch4-2', ['chapter34-link', 'final-priorities'], '精选迁移：不相关且各自正态不等于联合高斯；缺少条件时只能证宽平稳。'),
    ]),
    (2, 'P0', [
        ('exam2024-选择-2', ['random-interval'], '录音最难选择原题：先给定指数间隔T，再对Poisson(λ₂T)积分；几何计数从0起。'),
        ('exam2024-选择-3', ['poisson-rate'], '录音原题：每分钟2次、2分钟参数为4，先核时间单位再算恰好3次。'),
        ('exam2024-计算-3', ['bulb-increments', 'bulb-conditional'], '录音灯泡三步法：状态改独立增量；首只坏用等待时间；给总数4后N(1)≤1用条件二项得5/16。'),
        ('exam2025-计算-3', ['bulb-increments', 'final-priorities'], '典型过程直接原型：随机电报用泊松母函数和独立增量求矩，再用相关积分求方差。'),
    ]),
    (2, 'P1', [
        ('exam2025-填空-3', ['bulb-conditional'], '跨年迁移：先把第1/2次到达约束翻译成计数事件，再拆不重叠增量。'),
        ('exam2020-计算-2', ['bulb-conditional', 'bulb-increments'], '跨年迁移：给定总数先条件二项，解除条件后才得到独立泊松分流。'),
        ('exam2021-计算-3', ['bulb-increments', 'ms-regularity'], '跨年迁移：故障条件概率用后段增量，指数无记忆性与泊松通常均方不可导分别核对。'),
        ('exam2023-选择-6', ['bulb-conditional'], '跨年迁移：已知总人数的性别数按强度比例条件二项，不能误用均匀分布。'),
        ('selected-ch2-17', ['bulb-conditional'], '精选迁移：从联合泊松概率推导条件二项；条件期望作用于N₂，不是事件N₂=k。'),
    ]),
    (3, 'P0', [
        ('exam2024-选择-4', ['wiener-moments'], '录音原题：Wiener增量均值0，方差是σ²乘时间差，不能只写正态两个字。'),
        ('exam2024-选择-8', ['wiener-window'], '录音易错原题：滑动定长增量平稳，固定起点增量不平稳；两者均方不可导。'),
        ('exam2024-填空-1', ['wiener-moments'], '录音回讲原题18:54–19:49：题设σ²=1，协方差矩阵为[[2,2],[2,3]]，不是参考解的4倍。'),
        ('exam2024-填空-2', ['wiener-moments'], '录音19:51–20:01简讲直接原题：正态线性组合还要算均值与方差，交叉相关不能漏。'),
    ]),
    (3, 'P1', [
        ('exam2022-填空-7', ['wiener-window'], '跨年迁移：W不平稳、固定长度移动增量严/宽平稳，原参考把两个结论颠倒。'),
        ('exam2023-计算-3', ['final-priorities'], '跨年迁移：录音总结要求会求分布；指数变换先固定t，再写支撑y>t和Jacobian。'),
        ('exam2023-计算-4', ['wiener-moments'], '跨年迁移：两时刻Wiener先算min(s,t)矩阵，再写联合密度及特征函数。'),
        ('exam2025-填空-2', ['wiener-moments', 'final-priorities'], '跨年迁移：随机直线任意线性组合仍正态，但高维协方差可能奇异，无普通高维密度。'),
        ('selected-ch2-6', ['wiener-moments', 'independent-cross'], '精选迁移：独立随机漂移加Wiener先消去交叉项，再由st+σ²min(s,t)求分布。'),
    ]),
    (4, 'P0', [
        ('exam2024-选择-6', ['ms-regularity'], '录音原题：正态性本身不能保证均方Riemann可积，必须检查相关函数等条件。'),
        ('exam2024-选择-7', ['ms-regularity'], '录音原题：均方收敛推出依概率收敛；Poisson与Wiener均方连续但不可导。'),
        ('exam2024-填空-3', ['l2-calculation'], '录音原题：算E|Xₙ−1|²=(n−1)²/n³→0，均方极限是1，不是0。'),
        ('exam2024-填空-4', ['ms-regularity'], '录音20:48–21:07简讲直接原题：积分期望与平方积分期望分开，后者对R(t,t)积分。'),
        ('exam2024-填空-6', ['ms-regularity'], '录音21:16–21:35简讲直接原题：原过程和导数互相关对第二时刻求导，核对时差符号。'),
    ]),
    (4, 'P1', [
        ('exam2022-填空-8', ['ms-regularity'], '跨年迁移：零均值平稳过程积分方差为2∫(T−u)R(u)du，不是只积对角。'),
        ('exam2021-计算-4', ['wiener-window', 'ms-regularity'], '跨年迁移：滑动积分可导，导数为定长Wiener增量；积分后的过程和导数平稳性不同。'),
        ('exam2025-填空-8', ['l2-calculation'], '跨年迁移：小概率从n⁻³改为n⁻⁴仍要重算二阶误差，不可只看样本取值。'),
        ('selected-ch3-3', ['ms-regularity'], '精选迁移：指数协方差原点尖点使差商二阶矩发散，连续可积不代表可导。'),
        ('exam2025-选择-6', ['ms-regularity'], '跨年迁移：均方连续是二阶平均意义，不等于每条样本路径都连续。'),
    ]),
    (5, 'P0', [
        ('exam2024-选择-1', ['total-expectation'], '录音开篇原题：先将条件期望里的小写换大写，再两边取期望联立得EX=3、EY=−1。'),
        ('exam2024-选择-5', ['independent-cross'], '录音原题：独立推出互协方差0，互相关等于均值乘积，非零均值时不一定0。'),
    ]),
    (5, 'P1', [
        ('exam2022-选择-1', ['total-expectation'], '跨年迁移：换了条件均值系数仍先用全期望化二元方程，不把条件均值当样本恒等式。'),
        ('exam2025-选择-1', ['total-expectation'], '跨年迁移：随机样本量先条件化成已知项数，后对样本量再取期望。'),
        ('selected-ch1-1', ['independent-cross', 'final-priorities'], '精选迁移：按同一条样本算两时刻乘积再平均，不能把两个时刻重新独立抽样。'),
        ('selected-ch1-5', ['independent-cross'], '精选迁移：随机直线协方差展开四项，题设Cov(ξ,η)=2，不能擅自设独立。'),
        ('exam2021-计算-2', ['final-priorities', 'independent-cross'], '跨年迁移：随机平移直线两时刻共用同一个Y，联合分布不能按边缘相乘。'),
        ('selected-ch1-6', ['final-priorities'], '精选迁移：数字特征按同一个随机系数积分；一维密度先确定支撑与反变换。'),
    ]),
]


def build():
    exams = json.loads((CONTENT/'exams.json').read_text(encoding='utf-8-sig'))
    audio = json.loads((CONTENT/'audio.json').read_text(encoding='utf-8-sig'))
    highlights = {h['id']: h for h in audio['highlights']}
    questions = {q['id']: (q, p['shortTitle']) for p in exams['papers'] for q in p['questions']}
    questions.update({q['id']: (q, f"教材习题五{q['number']}") for q in exams['chapter5Selection']})
    questions.update({q['id']: (q, f"精选习题 Ch{q['chapter']}·{q['number']}") for q in exams['selectedExercises']})
    modules = [dict(id=id, title=title, timestamps=ts, teacherCue=cue, knowledgeIds=ks)
               for id, title, ts, cue, ks in MODULES]
    items = []
    for module, tier, rows in CURATION:
        for qid, suffixes, reason in rows:
            assert qid in questions, qid
            aids = ['audio-'+s for s in suffixes]
            assert all(a in highlights for a in aids), aids
            timestamps = [highlights[a]['timestamp'] for a in aids]
            # 原题的简讲/回讲虽未单列highlight，也保留精确录音定位。
            extra = {'exam2024-填空-1': '18:54–19:49', 'exam2024-填空-2': '19:51–20:01',
                     'exam2024-填空-4': '20:48–21:07', 'exam2024-填空-6': '21:16–21:35'}
            if qid in extra:
                timestamps.insert(0, extra[qid])
            items.append(dict(questionId=qid, moduleId=modules[module]['id'], tier=tier,
                              order=len(items)+1, audioIds=aids, timestamps=timestamps, teacherReason=reason))
    assert len(items) == len({i['questionId'] for i in items}) == 56
    assert sum(i['tier'] == 'P0' for i in items) == 25
    bank = dict(sourceAudio='2026年12月04日 17点37分.m4a（39分18秒，对应2024卷全卷讲解与期末总复习）',
                summary='35:45–37:40录音总结：一般10选择＋10填空＋3～4大题；最后大题最固定为马尔科夫链，倒数第二大题优先准备第3、4章平稳性、均方微积分和遍历综合；前面练Wiener、Poisson、正态过程的分布与数字特征及条件期望。具体卷面题数仍以各年原卷为准。',
                curationNote='P0为录音讲到的2024原题与总结指向的直接原型，P1为跨年/精选方法迁移；时间戳标示方法依据，不把迁移题说成录音逐题讲解。每题仅归一个主模块。',
                guide='content/audio-priority-guide.md', modules=modules, items=items)
    exams['audioPriorityBank'] = bank
    for h in audio['highlights']:
        h['relatedQuestionIds'] = [i['questionId'] for i in items if h['id'] in i['audioIds']]
        assert h['relatedQuestionIds'], h['id']
    for name, data in [('exams.json', exams), ('audio.json', audio)]:
        (CONTENT/name).write_text(json.dumps(data, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
    lines = ['# 随机过程 · 按录音重点题库', '', '## 录音考试蓝图（35:45–37:40）', '', bank['sourceAudio'], '', bank['summary'], '',
             bank['curationNote'], '', '**56道唯一题ID：P0必刷25题，P1迁移31题。**', '',
             '推荐冲刺：按下列模块1→6，第一轮只刷各模块P0，第二轮按模块补P1，最后回听错题时间戳。每题先遮答案独立做，再核对方法、条件与勘误。', '',
             '关键核对：2024填空3的均方极限为1，E|Xₙ−1|²→0；不是误差趋1。吸收链exam2025-计算-5与ch5-24及2020重复引用只计一个ID；换球教材每盒2球与2024每盒3球为不同参数题。', '',
             '| 模块 | P0 | P1 | 合计 |', '| --- | ---: | ---: | ---: |']
    counts = []
    for m in modules:
        rows = [i for i in items if i['moduleId'] == m['id']]
        p0 = sum(i['tier'] == 'P0' for i in rows)
        counts.append(dict(moduleId=m['id'], P0=p0, P1=len(rows)-p0, total=len(rows)))
        lines.append(f"| {m['title']} | {p0} | {len(rows)-p0} | {len(rows)} |")
    def cell(text):
        return str(text).replace('|', r'\|').replace('\n', '<br>')
    for n, m in enumerate(modules, 1):
        lines += ['', f"## {n}. {m['title']}", '', '**录音定位：** '+ '；'.join(m['timestamps']), '', '**教师提示（归纳）：** '+m['teacherCue']]
        for tier, label in [('P0', '必刷原题与直接原型'), ('P1', '跨年同型迁移')]:
            lines += ['', f'### {tier} · {label}', '', '| 完成 | ID | 来源 | 题名 | 关键方法 / 答案摘要 | 勘误与条件提醒 | 录音依据 |', '| --- | --- | --- | --- | --- | --- | --- |']
            for i in [i for i in items if i['moduleId'] == m['id'] and i['tier'] == tier]:
                q, source = questions[i['questionId']]
                lines.append('| '+ ' | '.join(map(cell, ['□', i['questionId'], source, q['title'],
                             q.get('focus', '')+' '+q['answer'], q.get('note') or i['teacherReason'], '；'.join(i['timestamps'])]))+' |')
    lines += ['', '## 使用与来源', '', '网页入口：考前重点突击 → 按录音重点刷题；题目驱动选择“录音重点题库”或“录音P0”；音频重点各段可直接打开相关题与解析。', '',
              '依据：完整39分18秒录音的941段Whisper转写，结合16条已核对摘要与2020–2025原题、教材及精选习题。机器术语误识以题库核对数学公式为准。原题详解、图片与完整勘误保留于网页同ID题目。', '']
    guide = '\n'.join(lines)
    (CONTENT/'audio-priority-guide.md').write_text(guide, encoding='utf-8')
    output = ROOT.parent/'output'
    assert output.is_dir(), output
    (output/'随机过程_按录音重点题库.md').write_text(guide, encoding='utf-8')
    print(json.dumps(dict(total=len(items), P0=25, P1=31, modules=counts, highlights=len(highlights)), ensure_ascii=False))


if __name__ == '__main__':
    build()
