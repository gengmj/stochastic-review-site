"""一页纸逐段对应真题教学生成器：从 exam-core-b5.json 与 exams.json 生成结构化教学数据与独立讲义。"""
from pathlib import Path
import json
import re

ROOT = Path(__file__).parent
DIST = ROOT / 'dist'
OUTPUT_GUIDE = ROOT.parent / 'output' / '随机过程_一页纸逐段对应真题教学.md'


def load_valid_question_ids():
    exams = json.loads((DIST / 'content/exams.json').read_text(encoding='utf-8-sig'))
    qmap = {}
    for p in exams['papers']:
        short = p.get('shortTitle') or p['title']
        for q in p['questions']:
            qmap[q['id']] = {
                'id': q['id'],
                'source': f"{short} · {q['type']}{q['number']}",
                'title': q['title'],
                'answer': q.get('answer', ''),
            }
    for q in exams.get('chapter5Selection', []):
        qmap[q['id']] = {
            'id': q['id'],
            'source': f"教材习题五 {q['number']}",
            'title': q['title'],
            'answer': q.get('answer', ''),
        }
    for q in exams.get('selectedExercises', []):
        qmap[q['id']] = {
            'id': q['id'],
            'source': f"精选习题 Ch{q['chapter']}·{q['number']}",
            'title': q['title'],
            'answer': q.get('answer', ''),
        }
    data_text = (DIST / 'data.js').read_text(encoding='utf-8-sig')
    for m in re.finditer(r"id:'([^']+)',lesson:\d+,level:'([^']+)',title:'([^']+)'", data_text):
        qid, level, title = m.groups()
        qmap.setdefault(qid, {'id': qid, 'source': level, 'title': title, 'answer': ''})
    return exams, qmap


# 16 blocks matching dist/content/exam-core-b5.json in exact order (01..08 Side 0, 09..16 Side 1)
BLOCK_SPECS = [
    {
        'blockId': 'core-expect',
        'lineUsages': [
            '选填考「哪个集合族构成 $\\sigma$-代数」时，逐条核对含 $\\Omega$、对补集封闭、对可数并封闭。',
            '题干给出 $E(Y\\mid X=x)$ 或 $E(Y\\mid X)$ 与 $E(X\\mid Y)$ 时，先改写为随机变量再两边取期望。',
            '需要由方差求二阶矩 $E[X^2]=\\mathrm{Var}X+(EX)^2$，或求随机个数之和的均值时使用。',
        ],
        'triggers': [
            '出现条件期望方程：$E(Y\\mid X=x)=ax+b$、$E(X\\mid Y=y)=cy+d$',
            '有限集合 $\\Omega=\\{1,2,3,4\\}$ 上判断哪个子集族是 $\\sigma$-代数',
            '随机样本量/随机个数和：$X\\mid Y=n\\sim B(n,p)$ 或 $S=\\sum_{i=1}^N Y_i$',
        ],
        'quickStrategy': '看到条件期望先“把小写变大写、再套一层 $E[\\cdot]$”；遇到 $\\sigma$-代数直接拿补集与并集一票否决。',
        'cases': [
            {
                'questionId': 'exam2024-选择-1',
                'label': '2024真题 · 选择1（录音开篇原题）',
                'promptDigest': '已知 $E(Y\\mid X=x)=-x+2$，$E(X\\mid Y=y)=y+4$，求 $E(X)$ 与 $E(Y)$。',
                'matchReason': '典型双条件期望求均值题，直接套用本格第 2 行全期望联立口诀。',
                'usedLines': [2],
                'applySteps': [
                    {
                        'lineRef': '第2行：$EY=E[E(Y\\mid X)]$；条件均值两式→取期望→联立求均值',
                        'action': '把条件式里的小写自变量换成随机变量：$E(Y\\mid X)=-X+2$，$E(X\\mid Y)=Y+4$。',
                        'result': '得到两条随机变量等式，可直接两边取数学期望。',
                    },
                    {
                        'lineRef': '第2行：两边取期望（全期望公式）',
                        'action': '左边应用 $E[E(Y\\mid X)]=E(Y)$、$E[E(X\\mid Y)]=E(X)$，右边按期望线性性展开：$E(Y)=-E(X)+2$，$E(X)=E(Y)+4$。',
                        'result': '化为关于 $E(X), E(Y)$ 的二元一次方程组。',
                    },
                    {
                        'lineRef': '第2行：联立求解',
                        'action': '把 $E(Y)=-E(X)+2$ 代入第二式：$E(X)=(-E(X)+2)+4 \\Rightarrow 2E(X)=6$，再回代得 $E(Y)=-3+2=-1$。',
                        'result': '解出 $E(X)=3,\\ E(Y)=-1$（2021选择1、2022选择1、2023选择1完全同模板）。',
                    },
                ],
                'finalAnswer': '$E[X]=3,\\ E[Y]=-1$（选 C）。',
                'pitfall': '切勿把 $E(Y\\mid X=x)$ 误当成普通函数 $y=-x+2$ 直接联立 $(x,y)$，必须先化成随机变量再取期望。',
            },
            {
                'questionId': 'exam2021-选择-2',
                'label': '2021真题 · 选择2（σ-代数检验）',
                'promptDigest': '在样本空间 $\\Omega=\\{1,2,3,4\\}$ 上，从四个子集族中选出能构成 $\\sigma$-代数的一项。',
                'matchReason': '直接核对本格第 1 行 $\\sigma$-代数的三条封闭性定义。',
                'usedLines': [1],
                'applySteps': [
                    {
                        'lineRef': '第1行：$\\sigma$-代数含 $\\Omega$（从而必含 $\\emptyset$）',
                        'action': '先扫一眼四个选项，凡缺少 $\\emptyset$ 或缺少 $\\Omega=\\{1,2,3,4\\}$ 的直接淘汰。',
                        'result': '快速排除不满足基本包含条件的干扰项。',
                    },
                    {
                        'lineRef': '第1行：对补集封闭、对可数并封闭',
                        'action': '检验 $\\{\\emptyset,\\{1,2\\},\\{3,4\\},\\Omega\\}$：$\\{1,2\\}^c=\\{3,4\\}$ 在族内，$\\{1,2\\}\\cup\\{3,4\\}=\\Omega$ 也在族内；其余选项均缺某子集的补集或两元素并集。',
                        'result': '唯一同时满足补集与并集封闭的是 $\\{\\emptyset,\\{1,2\\},\\{3,4\\},\\Omega\\}$。',
                    },
                ],
                'finalAnswer': '$\\{\\emptyset,\\{1,2\\},\\{3,4\\},\\Omega\\}$（选 A）。',
                'pitfall': '有限空间下最常错的是「漏检两集合的并集」或「只含单点 $\\{1\\}$ 却不含补集 $\\{2,3,4\\}$」。',
            },
            {
                'questionId': 'exam2025-选择-1',
                'label': '2025真题 · 选择1（条件二项全期望）',
                'promptDigest': '已知 $Y\\sim\\mathrm{Pois}(1)$，给定 $Y=n$ 时 $X\\mid Y=n\\sim B(n,1/2)$，求 $E(X)$。',
                'matchReason': '看到「给定 $Y=n$ 后 $X$ 的条件分布求 $E(X)$」，直接用本格第 2 行全期望公式。',
                'usedLines': [2, 3],
                'applySteps': [
                    {
                        'lineRef': '第2行：$EX=E[E(X\\mid Y)]$',
                        'action': '由 $X\\mid Y=n\\sim B(n,1/2)$ 得条件期望 $E(X\\mid Y=n)=n\\cdot\\frac{1}{2}$，把 $n$ 换回随机变量 $Y$ 得 $E(X\\mid Y)=\\frac{1}{2}Y$。',
                        'result': '把未知条件分布压缩成 $Y$ 的线性函数。',
                    },
                    {
                        'lineRef': '第2行：再对外层取期望',
                        'action': '由 $Y\\sim\\mathrm{Pois}(1)$ 知 $E(Y)=1$，故 $E(X)=E[\\frac{1}{2}Y]=\\frac{1}{2}\\cdot 1=\\frac{1}{2}$。',
                        'result': '一步算出 $E(X)=1/2$（也等价于第 3 行随机和 $ES=EN\\cdot EY_1=1\\cdot 1/2$）。',
                    },
                ],
                'finalAnswer': '$E[X]=1/2$（命题意图选 B）。',
                'pitfall': '勘误提醒：2025 原卷题干误同时写了「$X,Y$ 独立」与「$X\\mid Y=n\\sim B(n,1/2)$」，字面上两者矛盾；按全期望命题意图删去多余独立字样得 $1/2$。',
            },
        ],
    },
    {
        'blockId': 'core-normal',
        'lineUsages': [
            '由 $X$ 的特征函数求线性变换 $aX+b$ 的特征函数，或由特征函数反认分布。',
            '求两个独立同分布变量之差 $X-Y$ 的特征函数，或对联合正态向量做线性变换 $AX+b$。',
            '判断题遇到「边缘正态 $\\Rightarrow$ 联合正态」「正态向量协方差矩阵必须正定」时直接证伪。',
            '直接套用随机直线 $X(t)=A+Bt$ 的一维正态分布与概率密度（注意指数分母的 2）。',
        ],
        'triggers': [
            '求特征函数 $\\varphi_{aX+b}(u)$、$\\varphi_{X-Y}(u)$ 或由 $\\cos u$ 反推分布',
            '出现独立正态系数线性组合 $X(t)=A+Bt$ 求是否为正态过程及一维密度',
            '选择题出现「边缘正态」「协方差阵必须正定」等正误辨析',
        ],
        'quickStrategy': '正态题先查「是否联合正态（或独立正态）」；写一维正态密度时务必默念指数分母里的 $2\\sigma^2$。',
        'cases': [
            {
                'questionId': 'exam2025-填空-1',
                'label': '2025真题 · 填空1（iid 之差特征函数）',
                'promptDigest': '设 $X,Y$ 独立同分布，特征函数均为 $\\varphi(t)$，求 $X-Y$ 的特征函数。',
                'matchReason': '直接对应本格第 1、2 行的特征函数性质与独立同分布之差结论。',
                'usedLines': [1, 2],
                'applySteps': [
                    {
                        'lineRef': '第1行：$\\varphi_{aX+b}(u)=e^{iub}\\varphi_X(au)$',
                        'action': '对 $-Y$ 取 $a=-1,b=0$，得 $\\varphi_{-Y}(t)=\\varphi_Y(-t)=\\varphi(-t)=\\overline{\\varphi(t)}$。',
                        'result': '确定负号变量的特征函数为原特征函数的共轭。',
                    },
                    {
                        'lineRef': '第2行：独立同分布之差 $\\varphi_{X-Y}=|\\varphi_X|^2$',
                        'action': '由 $X,Y$ 独立，$\\varphi_{X-Y}(t)=\\varphi_X(t)\\varphi_{-Y}(t)=\\varphi(t)\\varphi(-t)=|\\varphi(t)|^2$。',
                        'result': '直接写出标准填空结果。',
                    },
                ],
                'finalAnswer': '$\\varphi(t)\\varphi(-t)=|\\varphi(t)|^2$。',
                'pitfall': '切勿丢掉共轭写成 $\\varphi(t)^2$（那是 $X+Y$ 的特征函数，不是 $X-Y$）。',
            },
            {
                'questionId': 'exam2025-填空-2',
                'label': '2025真题 · 填空2（随机直线正态过程）',
                'promptDigest': '设 $A,B$ 独立同服从 $N(0,1)$，$X(t)=A+Bt$，判断是否为正态过程并写一维概率密度及 $P(X(t)\\le 0)$。',
                'matchReason': '本格第 2、4 行直接对应联合正态线性变换与随机直线密度公式。',
                'usedLines': [2, 4],
                'applySteps': [
                    {
                        'lineRef': '第2行：联合正态向量 $AX+b\\sim N(Am+b,A\\Sigma A^T)$',
                        'action': '因为 $A,B$ 独立标准正态，$(A,B)$ 联合正态；任意有限时刻 $(X(t_1),\\dots,X(t_n))$ 都是 $(A,B)$ 的线性变换，故仍联合正态。',
                        'result': '第一空：$X(t)$ 是正态过程。',
                    },
                    {
                        'lineRef': '第4行：独立标准正态 $A,B$：$A+Bt\\sim N(0,1+t^2)$；密度指数 $-x^2/[2(1+t^2)]$',
                        'action': '算一维矩：$E[X(t)]=0$，$\\mathrm{Var}(X(t))=\\mathrm{Var}(A)+t^2\\mathrm{Var}(B)=1+t^2$，代入正态密度得 $f(x;t)=\\dfrac{1}{\\sqrt{2\\pi(1+t^2)}}e^{-\\frac{x^2}{2(1+t^2)}}$；对称于 0 故 $P(X(t)\\le 0)=\\frac{1}{2}$。',
                        'result': '完整得到后两空答案。',
                    },
                ],
                'finalAnswer': '是；$f(x;t)=\\dfrac{1}{\\sqrt{2\\pi(1+t^2)}}e^{-\\frac{x^2}{2(1+t^2)}}$；$1/2$。',
                'pitfall': '原答案勘误：流传 2025 解答版指数漏写了分母的 2，务必按本格第 4 行保留 $2(1+t^2)$。',
            },
            {
                'questionId': 'exam2023-选择-4',
                'label': '2023真题 · 选择4（边缘正态 vs 联合正态）',
                'promptDigest': '关于正态随机变量与正态过程的四个命题中，选出错误的一项（涉及「各自正态即联合正态」）。',
                'matchReason': '直接用本格第 3 行「边缘正态≠联合正态」一票否决。',
                'usedLines': [3],
                'applySteps': [
                    {
                        'lineRef': '第3行：边缘正态≠联合正态；协方差可奇异',
                        'action': '检查选项中声称「若 $X,Y$ 各自服从正态分布，则 $(X,Y)$ 服从二维正态分布」的语句——缺少「独立」或「联合正态」条件，反例可取 $Y=SX$（$S$ 独立等概率取 $\\pm 1$，或截断反射构造）。',
                        'result': '立刻锁定该命题错误；同时确认协方差奇异允许退化正态（见 2022 选择5）。',
                    },
                ],
                'finalAnswer': '错误项为声称边缘正态即可推出联合正态的选项 A。',
                'pitfall': '即使是「各自正态且不相关」，也不足以推出联合正态（见精选习题 Ch4·2）；必须明确「独立」或「联合正态」。',
            },
        ],
    },
    {
        'blockId': 'core-moments',
        'lineUsages': [
            '所有过程数字特征题的统一起手式：先 $m(t)$，再 $R(s,t)$，再 $C=R-m_sm_t$ 与 $D(t)=C(t,t)$。',
            '遇到随机系数线性过程 $Af(t)+Bg(t)$，区分独立带来的 $C=0$ 与 $R$ 未必为 0。',
            '双线性协方差展开的主对角项：先分别写出 $\\mathrm{Var}A\\,f_sf_t$ 与 $\\mathrm{Var}B\\,g_sg_t$。',
            '双线性协方差展开的交叉项：当 $A,B$ 相关时绝不能擅删 $+\\mathrm{Cov}(A,B)(f_sg_t+g_sf_t)$。',
            '遇到单调函数变换 $Y_t=te^X$ 等求一维分布/密度时，先写分布函数反解再求导，并注意定义域与退化时刻。',
        ],
        'triggers': [
            '出现 $Y(t)=te^X$、$\\eta(t)=X\\cos(\\beta t)$ 等函数变换求一维密度',
            '判断两独立随机过程 $X(t),Y(t)$ 的互相关 $R_{XY}$ 与互协方差 $C_{XY}$',
            '离散随机参数过程 $X(t)=\\cos(t+A)$ 求样本函数、均值与协方差',
        ],
        'quickStrategy': '算数字特征永远「先提出确定时间函数、再对随机变量取期望」；求密度永远「先写 $P(Y_t\\le y)$ 反解出 $X$ 的不等式、再对 $y$ 求导」。',
        'cases': [
            {
                'questionId': 'exam2023-计算-3',
                'label': '2023真题 · 计算3（$Y(t)=te^X$ 求密度）',
                'promptDigest': '设 $Y(t)=te^X\\ (t>0)$，其中 $X\\sim\\mathrm{Exp}(\\lambda)$，求 $Y(t)$ 的一维概率密度 $f_Y(y;t)$。',
                'matchReason': '与本格第 5 行 $Y_t=te^X$ 的分布变换模板完全一致。',
                'usedLines': [5],
                'applySteps': [
                    {
                        'lineRef': '第5行：$Y_t=te^X\\ (t>0)$：$F_Y(y)=F_X(\\ln(y/t))$（$y>t$ 且 $X>0$）',
                        'action': '因 $X>0$ 故 $Y(t)=te^X>t$。对 $y\\le t$，$F_Y(y;t)=0$；对 $y>t$，$F_Y(y;t)=P(te^X\\le y)=P\\bigl(X\\le\\ln\\tfrac{y}{t}\\bigr)=1-e^{-\\lambda\\ln(y/t)}=1-\\bigl(\\tfrac{t}{y}\\bigr)^\\lambda$。',
                        'result': '先拿到精确分段分布函数，自然标出了支撑集 $y>t$。',
                    },
                    {
                        'lineRef': '第5行：密度乘 $1/y$',
                        'action': '对 $y>t$ 求导：$f_Y(y;t)=\\dfrac{d}{dy}\\Bigl(1-t^\\lambda y^{-\\lambda}\\Bigr)=\\dfrac{\\lambda t^\\lambda}{y^{\\lambda+1}}$；也可用链式法则 $f_X(\\ln(y/t))\\cdot\\frac{1}{y}=\\lambda(t/y)^\\lambda\\cdot\\frac{1}{y}$。',
                        'result': '写出含分段范围 $y>t$ 与其余为 0 的完整密度。',
                    },
                ],
                'finalAnswer': '$f_Y(y;t)=\\dfrac{\\lambda t^\\lambda}{y^{\\lambda+1}}\\ (y>t)$，其余为 $0$。',
                'pitfall': '切勿漏写范围 $y>t$（因为 $X>0\\Rightarrow e^X>1\\Rightarrow Y(t)>t$，不是 $y>0$）。',
            },
            {
                'questionId': 'exam2024-选择-5',
                'label': '2024真题 · 选择5（独立与互相关/互协方差）',
                'promptDigest': '设随机过程 $X(t)$ 与 $Y(t)$ 相互独立，判断其互相关函数 $R_{XY}(s,t)$ 与互协方差函数 $C_{XY}(s,t)$ 的关系。',
                'matchReason': '直接对照本格第 1、2 行「独立 $\\Rightarrow C=0$，$R$ 未必 0」。',
                'usedLines': [1, 2],
                'applySteps': [
                    {
                        'lineRef': '第1行：$C=R-m_sm_t$；第2行：独立 $\\Rightarrow C=0$，$R$ 未必 0',
                        'action': '独立把乘积期望拆开：$R_{XY}(s,t)=E[X(s)Y(t)]=E[X(s)]E[Y(t)]=m_X(s)m_Y(t)$，代入互协方差定义得 $C_{XY}(s,t)=R_{XY}(s,t)-m_X(s)m_Y(t)=0$。',
                        'result': '只有当均值至少一个为 0 时 $R_{XY}$ 才为 0，而 $C_{XY}\\equiv 0$ 恒成立。',
                    },
                ],
                'finalAnswer': '$C_{XY}(s,t)=0$ 且 $R_{XY}(s,t)=m_X(s)m_Y(t)$（选 D）。',
                'pitfall': '录音 07:13 专门提醒：不能一看到「独立」就选「互相关为 0」，那是零均值时的特例。',
            },
            {
                'questionId': 'exam2022-计算-3',
                'label': '2022真题 · 计算3（离散随机相位数字特征）',
                'promptDigest': '设 $X(t)=\\cos(t+A)$，$P(A=i)=1/3\\ (i=0,\\pi/2,\\pi)$，求样本函数、一维/二维分布及 $m(t),C(s,t)$。',
                'matchReason': '利用本格第 1、5 行先列举离散样本，再按定义顺序求 $m,R,C$。',
                'usedLines': [1, 5],
                'applySteps': [
                    {
                        'lineRef': '第5行：二维先写联合事件',
                        'action': '把 $A=0,\\pi/2,\\pi$ 分别代入得 3 条等概率样本函数：$x_1(t)=\\cos t$，$x_2(t)=-\\sin t$，$x_3(t)=-\\cos t$（各占 $1/3$）。一维、二维分布即按这 3 个取值点各赋概率 $1/3$。',
                        'result': '先写清三条样本曲线，后面所有矩都只是三项求平均。',
                    },
                    {
                        'lineRef': '第1行：$m(t)=EX_t,\\ R(s,t)=E(X_sX_t),\\ C=R-m_sm_t$',
                        'action': '$m(t)=\\frac{1}{3}(\\cos t-\\sin t-\\cos t)=-\\frac{1}{3}\\sin t$；$R(s,t)=\\frac{1}{3}(2\\cos s\\cos t+\\sin s\\sin t)$；故 $C(s,t)=R(s,t)-\\frac{1}{9}\\sin s\\sin t=\\frac{2}{3}\\cos s\\cos t+\\frac{2}{9}\\sin s\\sin t$。',
                        'result': '核查 $s=t$ 时 $D(t)=\\frac{2}{3}\\cos^2 t+\\frac{2}{9}\\sin^2 t\\ge 0$。',
                    },
                ],
                'finalAnswer': '样本 $\\cos t,-\\sin t,-\\cos t$ 各概率 $1/3$；$m(t)=-\\frac{1}{3}\\sin t$；$C(s,t)=\\frac{2}{3}\\cos s\\cos t+\\frac{2}{9}\\sin s\\sin t$。',
                'pitfall': '注意 $A=\\pi/2$ 时 $\\cos(t+\\pi/2)=-\\sin t$（别漏负号），且 $\\cos t$ 与 $-\\cos t$ 相乘平方后都得 $+\\cos s\\cos t$，所以系数是 $2/3$。',
            },
        ],
    },
    {
        'blockId': 'core-wiener',
        'lineUsages': [
            '写维纳过程一维/两时刻均值、协方差矩阵以及任意增量 $W_t-W_s$ 的正态参数。',
            '遇到 $aW(t_1)+bW(t_2)$ 等线性组合求分布时，确定为正态并算清含 $2ab\\,\\mathrm{Cov}$ 的方差。',
            '遇到两个增量 $\\mathrm{Cov}(W_b-W_a,W_d-W_c)$ 时，直接数两个区间的重叠长度乘 $\\sigma^2$。',
            '看到 $e^{-t/2}W(e^t)$ 立刻认出平稳 OU 过程及其指数相关与不可导性。',
        ],
        'triggers': [
            '求 $(W(t_1),W(t_2))$ 的协方差矩阵、二维联合密度或二维特征函数',
            '求维纳增量或线性组合 $W(t_2)-W(t_1)$、$aW(s)+bW(t)$ 的分布与方差',
            '出现时间变换 $U(t)=e^{-t/2}W(e^t)$（OU 过程）及其积分分布',
        ],
        'quickStrategy': '维纳题先看 $\\sigma^2$ 是 $1$ 还是其他常数；两时刻协方差用 $\\sigma^2\\min(s,t)$，两增量协方差画数轴量重叠长度。',
        'cases': [
            {
                'questionId': 'exam2024-填空-1',
                'label': '2024真题 · 填空1（Wiener 协方差矩阵）',
                'promptDigest': '设 $W(t)$ 是参数 $\\sigma^2=1$ 的维纳过程，$X=W(2),\\ Y=W(3)$，求 $(X,Y)$ 的协方差矩阵。',
                'matchReason': '直接套用本格第 1 行 $C(s,t)=\\sigma^2\\min(s,t)$。',
                'usedLines': [1],
                'applySteps': [
                    {
                        'lineRef': '第1行：$EW_t=0,\\ C(s,t)=\\sigma^2\\min(s,t)$',
                        'action': '先核对题干参数 $\\sigma^2=1$。逐元计算：$C_{11}=\\min(2,2)=2$，$C_{12}=C_{21}=\\min(2,3)=2$，$C_{22}=\\min(3,3)=3$。',
                        'result': '直接拼出 $2\\times 2$ 对称正定协方差矩阵。',
                    },
                ],
                'finalAnswer': '$C=\\begin{pmatrix}2&2\\\\2&3\\end{pmatrix}$。',
                'pitfall': '重要勘误：流传 2024 答案版错抄了教材 $\\sigma^2=4$ 的结果 $\\begin{pmatrix}8&8\\\\8&12\\end{pmatrix}$！考场务必先看清题干给的 $\\sigma^2$。',
            },
            {
                'questionId': 'exam2023-计算-4',
                'label': '2023真题 · 计算4（维纳两时刻联合分布）',
                'promptDigest': '设 $W(t)$ 为标准维纳过程，$X=W(1),\\ Y=W(2)$，求协方差矩阵、二维联合密度及联合特征函数。',
                'matchReason': '结合本格第 1 行（求协方差矩阵）与第 2 行（维纳有限维联合正态）一步到位。',
                'usedLines': [1, 2],
                'applySteps': [
                    {
                        'lineRef': '第1行：$EW_t=0,\\ C(s,t)=\\sigma^2\\min(s,t)$（标准维纳 $\\sigma^2=1$）',
                        'action': '均值向量 $m=(0,0)^T$，协方差矩阵 $C=\\begin{pmatrix}\\min(1,1)&\\min(1,2)\\\\\\min(2,1)&\\min(2,2)\\end{pmatrix}=\\begin{pmatrix}1&1\\\\1&2\\end{pmatrix}$，行列式 $|C|=1$，逆矩阵 $C^{-1}=\\begin{pmatrix}2&-1\\\\-1&1\\end{pmatrix}$。',
                        'result': '拿到二维正态全部参数。',
                    },
                    {
                        'lineRef': '第2行：维纳过程有限维联合正态',
                        'action': '代入二维零均值正态密度 $f(x,y)=\\dfrac{1}{2\\pi\\sqrt{|C|}}\\exp\\bigl(-\\frac{1}{2}(x,y)C^{-1}(x,y)^T\\bigr)=\\dfrac{1}{2\\pi}\\exp\\bigl(-\\frac{2x^2-2xy+y^2}{2}\\bigr)$；特征函数 $\\varphi(u,v)=\\exp\\bigl(-\\frac{1}{2}(u,v)C(u,v)^T\\bigr)=\\exp\\bigl(-\\frac{u^2+2uv+2v^2}{2}\\bigr)$。',
                        'result': '也可用独立增量法 $f(x,y)=f_{W(1)}(x)f_{W(2)-W(1)}(y-x)$ 交叉验算，完全一致。',
                    },
                ],
                'finalAnswer': '$C=\\begin{pmatrix}1&1\\\\1&2\\end{pmatrix}$；$f(x,y)=\\dfrac{1}{2\\pi}e^{-(2x^2-2xy+y^2)/2}$；$\\varphi(u,v)=e^{-(u^2+2uv+2v^2)/2}$。',
                'pitfall': '用矩阵求逆写密度时，交叉项 $-2xy$ 来自 $C^{-1}$ 的两个非对角元 $-1$ 相加，别漏掉因子 2。',
            },
            {
                'questionId': 'exam2020-计算-4',
                'label': '2020真题 · 计算4（OU 过程与积分分布）',
                'promptDigest': '设 $W(t)$ 为标准维纳过程，$X(t)=e^{-t/2}W(e^t)$，$Y(t)=\\int_0^t X(u)du$，证 $X(t)$ 平稳、均值遍历并求 $Y(t)$ 分布。',
                'matchReason': '直接命中本格第 4 行平稳 OU 过程公式（再联动第 10 格积分方差公式）。',
                'usedLines': [1, 4],
                'applySteps': [
                    {
                        'lineRef': '第4行：$U_t=e^{-t/2}W(e^t)$：$R_U(\\tau)=\\sigma^2 e^{-|\\tau|/2}$，平稳 OU',
                        'action': '由 $EW(e^t)=0$ 得 $m_X(t)=0$；由第 1 行 $C_W(e^s,e^t)=\\min(e^s,e^t)=e^{\\min(s,t)}$ 得 $R_X(s,t)=e^{-(s+t)/2}e^{\\min(s,t)}=e^{-|t-s|/2}$。因 $X(t)$ 为高斯过程，宽平稳即严平稳。',
                        'result': '三行证出 $m=0$、$R_X(\\tau)=e^{-|\\tau|/2}$ 与严/宽平稳。',
                    },
                    {
                        'lineRef': '第4行 + 第10/11格：高斯线性积分仍高斯，计算二重积分方差',
                        'action': '$Y(t)$ 是高斯过程的确定积分故正态，$EY(t)=0$；$\\mathrm{Var}(Y(t))=2\\int_0^t(t-u)e^{-u/2}du=4t-8(1-e^{-t/2})$（$t>0$）。均值时间平均方差 $\\frac{\\mathrm{Var}(Y(T))}{T^2}\\to 0$，故均值均方遍历。',
                        'result': '一次把平稳、遍历与积分分布全解完。',
                    },
                ],
                'finalAnswer': '$m=0,\\ R_X(\\tau)=e^{-|\\tau|/2}$，严/宽平稳且均值均方遍历；$Y(t)\\sim N\\bigl(0,\\,4t-8(1-e^{-t/2})\\bigr)$（$t>0$）。',
                'pitfall': '注意必须是 $W(e^t)$ 才构成平稳 OU；若误印成 $e^{-t/2}W(t)$ 则方差为 $te^{-t}$ 根本不平稳（见 2021 选择8 疑误）。',
            },
        ],
    },
    {
        'blockId': 'core-window',
        'lineUsages': [
            '区分固定起点移时 $W_{t+b}-W_b$（方差 $\\sigma^2 t$ 随 $t$ 变，不平稳，但仍是维纳过程）与原始 $W_t$。',
            '认出定长滑动窗口 $W_{t+a}-W_t$（步长 $a$ 固定，严平稳且相关为三角形 $(a-|\\tau|)_+$）。',
            '一票判断 $W_t$、$W_{t+b}-W_b$、$W_{t+a}-W_t$ 全都均方不可导，且「平稳增量 $\\ne$ 平稳过程」。',
        ],
        'triggers': [
            '出现 $W(t+a)-W(t)$（窗口长度固定为 $a$）与 $W(t+b)-W(b)$（起点固定在 $b$）对比',
            '填空问「$W(t)$ 是不是平稳过程？$W(t+3)-W(t+1)$ 是不是宽平稳过程？」',
            '选择题问滑动增量过程是否严平稳、是否均方可微',
        ],
        'quickStrategy': '看括号里两时刻之差是不是常数：差为常数 $a$（如 $(t+3)-(t+1)=2$）就严平稳但不可导；差含 $t$（如 $(t+b)-b=t$）就不平稳但仍是维纳过程。',
        'cases': [
            {
                'questionId': 'exam2024-选择-8',
                'label': '2024真题 · 选择8（录音 13:37 重点警示）',
                'promptDigest': '设 $W(t)$ 为标准维纳过程，$a>0$，判断 $X(t)=W(t+a)-W(t)$ 的平稳性与均方微积分性质。',
                'matchReason': '录音 13:37 专门强调「一定要注意」，直接命中本格第 2、3 行。',
                'usedLines': [2, 3],
                'applySteps': [
                    {
                        'lineRef': '第2行：$V_t=W_{t+a}-W_t\\ (a>0)$ 严平稳：$R_V(\\tau)=\\sigma^2(a-|\\tau|)_+$',
                        'action': '窗口 $[t,t+a]$ 长度恒为 $a$，由维纳平稳正态增量知任意有限维分布平移不变，故严平稳（也是宽平稳）；两窗口 $[s,s+a]$ 与 $[t,t+a]$ 重叠长度为 $(a-|t-s|)_+$。',
                        'result': '确认 $X(t)$ 严平稳，且 $R_X(\\tau)=(a-|\\tau|)_+$。',
                    },
                    {
                        'lineRef': '第3行：相关在 0 有尖点 $\\Rightarrow$ 均方不可导',
                        'action': '$R_X(\\tau)=a-|\\tau|$ 在 $\\tau=0$ 处左右导数分别为 $+1$ 和 $-1$，二阶导数在 0 不存在，因此 $X(t)$ 均方连续但不可均方微分。',
                        'result': '锁定「严格平稳，但不可均方微分」。',
                    },
                ],
                'finalAnswer': '严格平稳，但不可均方微分（选 A）。',
                'pitfall': '切勿误以为「严平稳＋高斯过程」就光滑可导；$R_X(\\tau)$ 在原点折角（尖点）直接否决均方可微。',
            },
            {
                'questionId': 'exam2022-填空-7',
                'label': '2022真题 · 填空7（原标答颠倒勘误）',
                'promptDigest': '判断：维纳过程 $W(t)$（　）平稳过程，$W(t+3)-W(t+1)$（　）宽平稳过程。',
                'matchReason': '直接对照本格第 1、2 行秒答，同时避开原卷颠倒参考答案的巨坑。',
                'usedLines': [1, 2, 3],
                'applySteps': [
                    {
                        'lineRef': '第1行：$W_t$ 方差 $\\sigma^2 t$，不平稳',
                        'action': '$\\mathrm{Var}(W(t))=\\sigma^2 t$ 随时间 $t$ 线性增大，不满足平稳过程二阶矩/方差与 $t$ 无关的要求。',
                        'result': '第一空填「不是」。',
                    },
                    {
                        'lineRef': '第2行：$V_t=W_{t+a}-W_t$ 严平稳（从而宽平稳）',
                        'action': '令 $u=t+1$，则 $W(t+3)-W(t+1)=W(u+2)-W(u)$，窗口长度固定为 $a=2$，均值 0、自相关 $\\sigma^2(2-|\\tau|)_+$ 只依赖时差。',
                        'result': '第二空填「是」。',
                    },
                ],
                'finalAnswer': '不是；是。',
                'pitfall': '高危勘误：2022 原 PDF 附带的参考答案把两空写反成「是；不是」，千万别背错！',
            },
            {
                'questionId': 'exam2024-填空-9',
                'label': '2024真题 · 填空9（固定起点移时增量）',
                'promptDigest': '设 $W(t)$ 为维纳过程，$b>0$，判断 $Y(t)=W(t+b)-W(b)$ 是否平稳、是否为维纳过程。',
                'matchReason': '与 2025 填空9 同题，直接命中本格第 1 行。',
                'usedLines': [1, 3],
                'applySteps': [
                    {
                        'lineRef': '第1行：$W_{t+b}-W_b$ 方差 $\\sigma^2 t$，不平稳；后者仍为维纳过程',
                        'action': '起点固定为 $b$，区间 $[b,t+b]$ 长度是 $t$ 而非定值，故 $\\mathrm{Var}(Y(t))=\\sigma^2 t$ 依赖 $t$（不平稳）；但 $Y(0)=0$ 且保留了独立平稳正态增量，故仍是维纳过程。',
                        'result': '两空依次为「不是；是」。',
                    },
                ],
                'finalAnswer': '不是；是。',
                'pitfall': '看清减号后面是「固定常数 $b$」还是「随动的 $t$」：减 $W(b)$ 不平稳但是维纳，减 $W(t)$ 平稳但不是维纳。',
            },
        ],
    },
    {
        'blockId': 'core-poisson',
        'lineUsages': [
            '单区间计数概率计算：先核对单位时间强度 $\\lambda$ 与区间长度 $t-s$，再代入 $q=\\lambda(t-s)$。',
            '直接写泊松过程的均值、方差、协方差 $C(s,t)=\\lambda\\min(s,t)$ 与自相关 $R=C+\\lambda^2 st$。',
            '遇到多时刻联合/条件计数概率时，先把事件拆成互不重叠区间上的增量再相乘。',
        ],
        'triggers': [
            '出现「每分钟/每小时平均到达 $\\lambda$ 次，求 $t$ 时间内发生 $k$ 次的概率」',
            '求泊松过程 $R_N(s,t)$、$C_N(s,t)$',
            '出现多时刻条件概率 $P(N(5)=k\\mid N(3)=m)$ 或联合概率 $P(N(s)=m,N(t)=n)$',
        ],
        'quickStrategy': '泊松计数先查「$\\lambda$ 和时间区间单位是否统一」，再牢记「状态 $N(s)$ 与 $N(t)$ 不独立，必须改成增量 $N(t)-N(s)$ 才能拆乘」。',
        'cases': [
            {
                'questionId': 'exam2024-选择-3',
                'label': '2024真题 · 选择3（参数乘时间长度）',
                'promptDigest': '某泊松到达流平均每分钟 2 次，求 2 分钟内恰好到达 3 次的概率。',
                'matchReason': '录音 05:31 专门提醒「别把 2 分钟的参数当成 2」，直接用本格第 1 行。',
                'usedLines': [1],
                'applySteps': [
                    {
                        'lineRef': '第1行：$N_t-N_s\\sim\\mathrm{Pois}(q),\\ q=\\lambda(t-s)$',
                        'action': '强度 $\\lambda=2$/分钟，时长 $t=2$ 分钟，故参数 $q=\\lambda t=2\\times 2=4$，即 $N(2)\\sim\\mathrm{Pois}(4)$。',
                        'result': '确定分布参数 $q=4$。',
                    },
                    {
                        'lineRef': '第1行：$P(k)=e^{-q}q^k/k!$',
                        'action': '代入 $q=4,\\ k=3$：$P(N(2)=3)=e^{-4}\\dfrac{4^3}{3!}=\\dfrac{64}{6}e^{-4}=\\dfrac{32}{3}e^{-4}$。',
                        'result': '化简得最终选项。',
                    },
                ],
                'finalAnswer': '$P(N(2)=3)=\\dfrac{32}{3}e^{-4}$（选 A）。',
                'pitfall': '最常见失误是直接拿 $\\lambda=2$ 当参数算成 $e^{-2}2^3/3!$。',
            },
            {
                'questionId': 'exam2022-填空-3',
                'label': '2022真题 · 填空3（泊松两时刻自相关）',
                'promptDigest': '设 $N(t)$ 是强度为 $\\lambda$ 的泊松过程，求 $R_N(t,t+s)\\ (s,t\\ge 0)$。',
                'matchReason': '直接代入本格第 2 行 $C(s,t)=\\lambda\\min(s,t)$ 与 $R=C+\\lambda^2 st$。',
                'usedLines': [2],
                'applySteps': [
                    {
                        'lineRef': '第2行：$C(s,t)=\\lambda\\min(s,t),\\ R=C+\\lambda^2 st$',
                        'action': '因为 $s\\ge 0$，所以 $\\min(t,t+s)=t$，两时刻均值乘积为 $m(t)m(t+s)=(\\lambda t)(\\lambda(t+s))=\\lambda^2 t(t+s)$。',
                        'result': '直接相加得 $R_N(t,t+s)=\\lambda t+\\lambda^2 t(t+s)$。',
                    },
                ],
                'finalAnswer': '$\\lambda t+\\lambda^2 t(t+s)$。',
                'pitfall': '别把自相关 $R_N$ 和协方差 $C_N=\\lambda t$ 混写——泊松过程均值 $\\lambda t\\ne 0$，必须加上 $\\lambda^2 t(t+s)$！',
            },
            {
                'questionId': 'exam2021-计算-3',
                'label': '2021真题 · 计算3（设备故障增量条件概率）',
                'promptDigest': '设备故障数 $N(t)$ 为强度 $\\lambda$ 的泊松过程，求 $P(N(5)=4\\mid N(3)=2)$、$R_N(s,t)$、均方导数及首次故障时间分布。',
                'matchReason': '综合运用本格第 1、2、3 行（独立增量改写 + 相关公式）。',
                'usedLines': [1, 2, 3],
                'applySteps': [
                    {
                        'lineRef': '第3行：状态不独立，多时刻先拆不重叠增量',
                        'action': '在 $N(3)=2$ 条件下，事件 $\\{N(5)=4\\}$ 等价于增量 $\\{N(5)-N(3)=2\\}$；由独立增量性，条件可直接去掉：$P(N(5)-N(3)=2\\mid N(3)=2)=P(N(5)-N(3)=2)$。',
                        'result': '化成单区间泊松概率。',
                    },
                    {
                        'lineRef': '第1行与第2行：代入 $q=2\\lambda$ 及 $R_N$ 公式',
                        'action': '由 $N(5)-N(3)\\sim\\mathrm{Pois}(2\\lambda)$ 得概率 $e^{-2\\lambda}\\frac{(2\\lambda)^2}{2!}=2\\lambda^2 e^{-2\\lambda}$；由第 2 行直接写 $R_N(s,t)=\\lambda\\min(s,t)+\\lambda^2 st$；同时泊松过程无通常均方导数（第 9 格）。',
                        'result': '全部核心小问迎刃而解。',
                    },
                ],
                'finalAnswer': '条件概率 $2\\lambda^2 e^{-2\\lambda}$；$R_N(s,t)=\\lambda\\min(s,t)+\\lambda^2 st$；无通常均方导数；$T_1\\sim\\mathrm{Exp}(\\lambda)$；无记忆生存概率 $e^{-8\\lambda}$。',
                'pitfall': '原题若问「写出导数过程」，需明确说明泊松过程差商二阶矩发散、通常意义下均方不可导。',
            },
        ],
    },
    {
        'blockId': 'core-arrivals',
        'lineUsages': [
            '算到达间隔 $S_i$、第 $k$ 次到达时刻 $T_k$ 的均值 $k/\\lambda$ 或首次到达概率 $P(a<T_1\\le b)$。',
            '把「第 $k$ 次到达在某时刻前/后」翻译成计数事件 $\\{T_k\\le t\\}=\\{N_t\\ge k\\}$，或用条件二项 $N_s\\mid N_t=n\\sim B(n,s/t)$。',
            '遇到「灯泡/设备寿命均值 $\\mu$」应用题时，按三步法先取 $\\lambda=1/\\mu$ 再设起点翻译事件。',
        ],
        'triggers': [
            '出现「灯泡寿命均值 0.5 小时」「故障间隔服从指数分布」应用大题',
            '出现到达时刻联合事件 $\\{T_1>1,\\ T_2\\le 2\\}$ 或 $\\{W_1>1,\\ W_2\\le 2\\}$',
            '出现「已知到时刻 $t$ 共发生 $n$ 次，求前 $s$ 时间内发生 $k$ 次（或第 $j$ 次在某区间）」',
        ],
        'quickStrategy': '看到到达时刻 $T_k$ 立刻翻译成计数 $N(t)$；看到「已知到终点总数 $N(t)=n$」立刻切条件二项分布 $B(n,s/t)$，绝不可再用独立增量！',
        'cases': [
            {
                'questionId': 'exam2024-计算-3',
                'label': '2024真题 · 计算3（录音精讲灯泡三步大题）',
                'promptDigest': '上午 5 点开灯，灯泡寿命均值 0.5 小时指数分布，坏即换新。(1) 6点坏1只且9点坏3只；(2) 第1只6–7点坏；(3) 已知7点坏4只，第2只6–7点坏的概率。',
                'matchReason': '录音 28:51–35:31 逐问精讲原型，完整覆盖本格 1–3 行全部公式。',
                'usedLines': [1, 2, 3],
                'applySteps': [
                    {
                        'lineRef': '第3行：寿命均值取倒数 $\\lambda$ → 设起点（5点为 $t=0$）',
                        'action': '均值 $1/\\lambda=0.5\\Rightarrow \\lambda=2$/小时，记 $N(t)$ 为 $t$ 小时内已坏只数（$N(t)\\sim\\mathrm{Pois}(2t)$）。6点对应 $t=1$，7点 $t=2$，9点 $t=4$。',
                        'result': '完成建模与时间轴统一。',
                    },
                    {
                        'lineRef': '第3行（独立增量）+ 第1行（$T_1\\sim\\mathrm{Exp}(2)$）',
                        'action': '(1) 拆不重叠增量：$P(N(1)=1,N(4)=3)=P(N(1)=1)P(N(4)-N(1)=2)=(2e^{-2})\\cdot(\\frac{6^2}{2!}e^{-6})=36e^{-8}$；(2) 第一只在 $(1,2]$ 坏即 $P(1<T_1\\le 2)=e^{-2}-e^{-4}$。',
                        'result': '秒杀前两问：$(1)\\ 36e^{-8}$，$(2)\\ e^{-2}-e^{-4}$。',
                    },
                    {
                        'lineRef': '第2行：$\\{T_k\\le t\\}=\\{N_t\\ge k\\}$ 与 $N_s\\mid N_t=n\\sim B(n,s/t)$',
                        'action': '(3) 已知 $N(2)=4$，说明前 2 小时已坏 4 只，第 2 只必然在 7 点前坏；要在 6–7 点坏，等价于 6 点前最多坏 1 只，即 $\\{N(1)\\le 1\\}$。由 $N(1)\\mid N(2)=4\\sim B(4,1/2)$，得 $P(N(1)\\le 1\\mid N(2)=4)=\\dfrac{\\binom{4}{0}+\\binom{4}{1}}{2^4}=\\dfrac{5}{16}$。',
                        'result': '得出第三问精确答案 $5/16$。',
                    },
                ],
                'finalAnswer': '$(1)\\ 36e^{-8}$；$(2)\\ e^{-2}(1-e^{-2})$；$(3)\\ 5/16$。',
                'pitfall': '录音 34:22 反复强调：第(3)问已知总数 $N(2)=4$ 后前后两小时不再独立，且「第 2 只在 6–7 点坏」等价于 $N(1)\\le 1$（0只或1只），不是 $N(2)-N(1)=2$！',
            },
            {
                'questionId': 'exam2025-填空-3',
                'label': '2025真题 · 填空3（到达事件转计数）',
                'promptDigest': '设强度 $\\lambda=3$ 的泊松过程到达时刻为 $W_1,W_2,\\dots$，求 $P(W_1>1,\\ W_2\\le 2)$。',
                'matchReason': '直接套用本格第 2 行等价转换 $\\{T_k\\le t\\}=\\{N_t\\ge k\\}$。',
                'usedLines': [2],
                'applySteps': [
                    {
                        'lineRef': '第2行：$\\{T_k\\le t\\}=\\{N_t\\ge k\\}$',
                        'action': '把两条到达时刻不等式全部译成计数事件：$W_1>1\\iff N(1)=0$；$W_2\\le 2\\iff N(2)\\ge 2$。',
                        'result': '原事件化为 $\\{N(1)=0,\\ N(2)\\ge 2\\}$。',
                    },
                    {
                        'lineRef': '第3行：译成不重叠增量再用独立增量相乘',
                        'action': '在 $N(1)=0$ 下 $N(2)\\ge 2\\iff N(2)-N(1)\\ge 2$，于是概率 $=P(N(1)=0)P(N(2)-N(1)\\ge 2)=e^{-3}\\bigl(1-e^{-3}-3e^{-3}\\bigr)=e^{-3}-4e^{-6}$。',
                        'result': '两步算出精确封闭解。',
                    },
                ],
                'finalAnswer': '$e^{-3}-4e^{-6}$。',
                'pitfall': '切勿误以为 $W_1$ 和 $W_2$ 独立而把 $P(W_1>1)P(W_2\\le 2)$ 直接相乘！本格第 2 行已明示「到达时刻不独立」。',
            },
            {
                'questionId': 'exam2023-选择-6',
                'label': '2023真题 · 选择6（条件二项分流期望）',
                'promptDigest': '独立进入商场的男、女顾客分别为强度 $\\lambda_1,\\lambda_2$（如 $1:2$）的泊松过程，已知共进入 100 人，求男性分布及女性期望。',
                'matchReason': '同源条件二项思想（结合本格第 2 行条件二项与第 8 格独立叠加/分流）。',
                'usedLines': [2],
                'applySteps': [
                    {
                        'lineRef': '第2行：已知总计数后，子流服从条件二项分布',
                        'action': '总人数 $N=N_1+N_2\\sim\\mathrm{Pois}((\\lambda_1+\\lambda_2)t)$，给定 $N=100$ 时，每位顾客独立以 $p=\\frac{\\lambda_1}{\\lambda_1+\\lambda_2}=\\frac{1}{3}$ 为男性，故 $N_1\\mid N=100\\sim B(100,1/3)$。',
                        'result': '男性条件分布为 $B(100,1/3)$，女性期望 $100\\times\\frac{2}{3}=\\frac{200}{3}\\approx 66.7$。',
                    },
                ],
                'finalAnswer': '男性 $B(100,1/3)$，女性期望 $200/3\\approx 66.7$（选 A）。',
                'pitfall': '注意比例系数是 $\\lambda_1/(\\lambda_1+\\lambda_2)$，与时间 $t$ 无关，也不是均匀分布。',
            },
        ],
    },
    {
        'blockId': 'core-mixture',
        'lineUsages': [
            '遇到两个独立泊松过程叠加或单个泊松按概率 $p$ 独立标记分流时，直接套强度公式与独立性结论。',
            '遇到「在过程 1 的一个到达间隔 $T$ 内，过程 2 到达次数 $K$ 的分布」时，按条件化再积分一步推出几何分布。',
            '直接套用随机时间混合计数结果 $P(K=k)=\\lambda_1\\lambda_2^k/(\\lambda_1+\\lambda_2)^{k+1}\\ (k\\ge 0)$。',
            '遇到随机电报 $Y_t=G(-1)^{N_t}$ 时，直接用泊松母函数 $E[z^{N_t}]=e^{\\lambda t(z-1)}$ 取 $z=-1$ 求自相关。',
        ],
        'triggers': [
            '「两个独立泊松过程，在一个过程的相邻到达间隔内，另一过程到达 $k$ 次的概率」',
            '出现随机电报信号 $Y(t)=G(-1)^{N(t)}$ 或 $(-1)^{N(t)}$ 求自相关与积分方差',
            '证明泊松过程按概率 $p,1-p$ 分流后两个子过程相互独立',
        ],
        'quickStrategy': '随机时间计数先固定 $T=t$ 写条件泊松再积分；随机电报用 $z=-1$ 代泊松母函数，千万别只靠边缘正态就说它是高斯过程。',
        'cases': [
            {
                'questionId': 'exam2024-选择-2',
                'label': '2024真题 · 选择2（录音点名最难选择题）',
                'promptDigest': '两个独立泊松过程强度分别为 $\\lambda_1,\\lambda_2$，求第一个过程相邻两次到达间隔内，第二个过程到达次数 $K$ 的分布。',
                'matchReason': '录音 05:07 老师直称「选择题中最难的一个」，本格第 2、3 行直接给出推导与终式。',
                'usedLines': [2, 3],
                'applySteps': [
                    {
                        'lineRef': '第2行：独立 $T\\sim\\mathrm{Exp}(\\lambda_1)$，$K\\mid T=t\\sim\\mathrm{Pois}(\\lambda_2 t)$',
                        'action': '记第一个过程的相邻间隔为 $T\\sim\\mathrm{Exp}(\\lambda_1)$，固定 $T=t$ 时，第二个过程在该时长内的计数 $K\\mid T=t\\sim\\mathrm{Pois}(\\lambda_2 t)$。',
                        'result': '写出条件概率 $P(K=k\\mid T=t)=e^{-\\lambda_2 t}\\dfrac{(\\lambda_2 t)^k}{k!}$。',
                    },
                    {
                        'lineRef': '第3行：$P(K=k)=\\lambda_1\\lambda_2^k/(\\lambda_1+\\lambda_2)^{k+1},\\ k\\ge 0$',
                        'action': '乘以 $T$ 的密度 $\\lambda_1 e^{-\\lambda_1 t}$ 对 $t\\in(0,\\infty)$ 积分，利用 $\\int_0^\\infty t^k e^{-(\\lambda_1+\\lambda_2)t}dt=\\dfrac{k!}{(\\lambda_1+\\lambda_2)^{k+1}}$ 消去 $k!$。',
                        'result': '直接得 $P(K=k)=\\dfrac{\\lambda_1\\lambda_2^k}{(\\lambda_1+\\lambda_2)^{k+1}},\\ k=0,1,2,\\dots$。',
                    },
                ],
                'finalAnswer': '$P(K=k)=\\dfrac{\\lambda_1\\lambda_2^k}{(\\lambda_1+\\lambda_2)^{k+1}}\\ (k\\ge 0)$（选 B）。',
                'pitfall': '注意 $k$ 从 $0$ 开始计数（可能一次也没来），且分子是 $\\lambda_1\\lambda_2^k$，别把 $\\lambda_1$ 与 $\\lambda_2$ 写反。',
            },
            {
                'questionId': 'exam2025-计算-3',
                'label': '2025真题 · 计算3（随机电报大题）',
                'promptDigest': '设 $G\\sim N(0,1)$ 与强度 $\\lambda$ 的泊松过程 $N(t)$ 独立，$Y(t)=G(-1)^{N(t)}$，求 $m_Y,R_Y(s,t)$、一维分布及 $Z(T)=\\int_0^T Y(s)ds$ 的方差。',
                'matchReason': '本格第 4 行专为随机电报大题准备，再配合第 10 格二重积分求方差。',
                'usedLines': [4],
                'applySteps': [
                    {
                        'lineRef': '第4行：独立 $G,N$，$EG=0,EG^2=1$：$Y_t=G(-1)^{N_t}$，用 $Ez^{N_t}=e^{\\lambda t(z-1)}$',
                        'action': '$m_Y(t)=E[G]E[(-1)^{N(t)}]=0$。对 $s\\le t$，$Y(s)Y(t)=G^2(-1)^{N(s)+N(t)}=G^2(-1)^{2N(s)}(-1)^{N(t)-N(s)}=G^2(-1)^{N(t)-N(s)}$；对母函数取 $z=-1$ 得 $R_Y(s,t)=1\\cdot e^{-2\\lambda|t-s|}$。',
                        'result': '三行写出 $m_Y=0$ 与 $R_Y(s,t)=e^{-2\\lambda|t-s|}$。',
                    },
                    {
                        'lineRef': '第4行 + 第10格积分方差公式',
                        'action': '因 $G$ 对称于 0 且与 $N(t)$ 独立，乘 $\\pm 1$ 分布不变，故一维 $Y(t)\\sim N(0,1)$；对 $Z(T)=\\int_0^T Y(s)ds$，由对称区间降重公式 $\\mathrm{Var}Z(T)=2\\int_0^T(T-u)e^{-2\\lambda u}du=\\dfrac{T}{\\lambda}-\\dfrac{1-e^{-2\\lambda T}}{2\\lambda^2}$。',
                        'result': '全部四小问完整收敛。',
                    },
                ],
                'finalAnswer': '$m_Y=0$；$R_Y(s,t)=e^{-2\\lambda|t-s|}$；$Y(t)\\sim N(0,1)$；$\\mathrm{Var}Z(T)=\\dfrac{T}{\\lambda}-\\dfrac{1-e^{-2\\lambda T}}{2\\lambda^2}$。',
                'pitfall': '切勿由 $Y(t)\\sim N(0,1)$ 妄断 $Y(t)$ 是高斯过程：各时刻共用 $|G|$，联合分布不是一般联合高斯！',
            },
            {
                'questionId': 'exam2020-计算-2',
                'label': '2020真题 · 计算2（泊松独立分流证明）',
                'promptDigest': '商场顾客按强度 $\\lambda$ 泊松流到达，每位顾客独立以概率 $p$ 为男、$q=1-p$ 为女，证男、女计数过程 $N_1(t),N_2(t)$ 相互独立并求分布。',
                'matchReason': '直接对应本格第 1 行独立 $p$ 标记分流定理的完整证明。',
                'usedLines': [1],
                'applySteps': [
                    {
                        'lineRef': '第1行：独立 $p$ 标记分流，两支独立，强度 $\\lambda p,\\ \\lambda(1-p)$',
                        'action': '计算联合概率：$P(N_1(t)=m,N_2(t)=n)=P(N(t)=m+n)\\binom{m+n}{m}p^m q^n=e^{-\\lambda t}\\dfrac{(\\lambda t)^{m+n}}{(m+n)!}\\dfrac{(m+n)!}{m!n!}p^m q^n$。',
                        'result': '整理指数项 $e^{-\\lambda t}=e^{-\\lambda pt}e^{-\\lambda qt}$ 并合并幂次。',
                    },
                    {
                        'lineRef': '第1行：验证边缘乘积分解',
                        'action': '拆成 $\\Bigl(e^{-\\lambda pt}\\dfrac{(\\lambda pt)^m}{m!}\\Bigr)\\Bigl(e^{-\\lambda qt}\\dfrac{(\\lambda qt)^n}{n!}\\Bigr)$，恰好是 $\\mathrm{Pois}(\\lambda pt)$ 与 $\\mathrm{Pois}(\\lambda qt)$ 的乘积。结合独立增量性知两过程相互独立。',
                        'result': '一步证出两支分布与独立性。',
                    },
                ],
                'finalAnswer': '$N_1(t)\\sim\\mathrm{Pois}(\\lambda pt)$，$N_2(t)\\sim\\mathrm{Pois}(\\lambda qt)$，且两分流过程相互独立。',
                'pitfall': '注意：未给定总数时两支独立；一旦「已知总数 $N(t)=n$」，两支变为条件二项分布且不再独立（见第 7 格）。',
            },
        ],
    },
    {
        'blockId': 'core-ms',
        'lineUsages': [
            '判断随机变量序列是否均方收敛，以及均方收敛、依概率收敛、依分布收敛之间的强弱蕴含关系。',
            '遇到「以小概率 $p_n$ 取 $n$，其余 $1-p_n$ 取 1」直接代公式 $E|X_n-1|^2=p_n(n-1)^2$。',
            '用相关函数在对角点（或宽平稳时在 0 点）连续判断均方连续，并记住维纳/泊松连续但不可导。',
        ],
        'triggers': [
            '出现 $P(X_n=n)=n^{-3}$ 或 $n^{-4}$、$P(X_n=1)=1-p_n$ 问是否均方收敛及极限',
            '选择题比较「均方收敛、依概率收敛、均方连续、均方可导、均方可积」的推出关系',
            '给相关函数 $R(\\tau)$ 问是否均方连续',
        ],
        'quickStrategy': '小概率大取值题绝不靠直觉猜 0，先看“大概率落在哪”确定候选极限 $c=1$，再算 $E|X_n-1|^2=p_n(n-1)^2\\to 0$。',
        'cases': [
            {
                'questionId': 'exam2024-填空-3',
                'label': '2024真题 · 填空3（小概率大取值均方收敛）',
                'promptDigest': '设 $P(X_n=n)=n^{-3}$， $P(X_n=1)=1-n^{-3}$，判断 $\\{X_n\\}$ 是否均方收敛并求均方极限。',
                'matchReason': '录音 20:01 重点提醒直接套本格第 2 行计算二阶误差。',
                'usedLines': [1, 2],
                'applySteps': [
                    {
                        'lineRef': '第2行：小概率 $p_n$ 取 $n$、其余取 1：$E|X_n-1|^2=p_n(n-1)^2$',
                        'action': '因 $1-n^{-3}\\to 1$，候选极限为常数 $1$。计算均方误差：$E|X_n-1|^2=n^{-3}(n-1)^2+(1-n^{-3})(1-1)^2=\\dfrac{(n-1)^2}{n^3}$。',
                        'result': '当 $n\\to\\infty$ 时 $\\dfrac{(n-1)^2}{n^3}\\sim\\dfrac{1}{n}\\to 0$。',
                    },
                    {
                        'lineRef': '第1行：$X_n\\to X\\ (L^2)\\iff E|X_n-X|^2\\to 0$',
                        'action': '误差趋于 0 说明 $X_n$ 均方收敛，且均方极限为 $1$（不是 0！）。',
                        'result': '直接写出两空答案。',
                    },
                ],
                'finalAnswer': '是，均方收敛于 $1$。',
                'pitfall': '高频错坑：误差 $E|X_n-1|^2\\to 0$，但随机变量本身的均方极限是 $1$，不是 $0$！',
            },
            {
                'questionId': 'exam2025-填空-8',
                'label': '2025真题 · 填空8（2024 同型升级 $p_n=n^{-4}$）',
                'promptDigest': '设 $P(X_n=n)=n^{-4}$，$P(X_n=1)=1-n^{-4}$，判断 $\\{X_n\\}$ 是否均方收敛并求极限。',
                'matchReason': '连续两年原模原样考查本格第 2 行。',
                'usedLines': [1, 2],
                'applySteps': [
                    {
                        'lineRef': '第2行：$E|X_n-1|^2=p_n(n-1)^2$；$p$ 为 $n^{-3}$ 或 $n^{-4}$ 时极限为 1',
                        'action': '代入 $p_n=n^{-4}$：$E|X_n-1|^2=\\dfrac{(n-1)^2}{n^4}\\sim\\dfrac{1}{n^2}\\to 0$。',
                        'result': '同样立即得均方收敛于 $1$。',
                    },
                ],
                'finalAnswer': '是，均方收敛于 $1$。',
                'pitfall': '顺便记住分界线：若 $p_n=n^{-2}$ 则 $(n-1)^2/n^2\\to 1\\ne 0$，此时依概率收敛于 1 但不均方收敛！',
            },
            {
                'questionId': 'exam2024-选择-7',
                'label': '2024真题 · 选择7（均方概念辨析）',
                'promptDigest': '辨析均方收敛与依概率收敛、均方连续与均方可导（特别是维纳/泊松过程）之间的真假命题。',
                'matchReason': '录音 08:37–13:17 详细辨析，直接对照本格第 1、3 行逐项核查。',
                'usedLines': [1, 3],
                'applySteps': [
                    {
                        'lineRef': '第1行：均方 $\\Rightarrow$ 依概率 $\\Rightarrow$ 依分布',
                        'action': '由 Chebyshev 不等式，均方收敛必推出依概率收敛，反之不成立（如 $p_n=n^{-2}$ 反例）。',
                        'result': '筛掉反向蕴含的错误选项。',
                    },
                    {
                        'lineRef': '第3行：维纳／泊松均方连续但不可导',
                        'action': '均方可导必均方连续，但均方连续推不出均方可导（标准反例就是维纳过程与泊松过程）。',
                        'result': '迅速锁定正确选项 D。',
                    },
                ],
                'finalAnswer': '选 D（均方连续、收敛、可导与可积各判据不可混用）。',
                'pitfall': '切勿凭「正态过程」或「样本连续」去猜均方可导或均方可积，一切以二阶矩与相关函数判据为准。',
            },
        ],
    },
    {
        'blockId': 'core-calculus',
        'lineUsages': [
            '求导数过程 $X\'(t)$ 的均值、自相关函数（平稳时直接用 $R_{X\'}(\\tau)=-R_X\'\'(\\tau)$）。',
            '求均方积分 $Y=\\int_a^b g(t)X_tdt$ 的均值 $EY$（期望与积分交换）。',
            '求均方积分 $Y$ 的方差 $\\mathrm{Var}Y$（对协方差函数做二重积分）。',
            '判断紧区间均方可积（$R$ 连续即充分），并确认高斯过程求导/积分后仍是高斯过程。',
        ],
        'triggers': [
            '给定 $R_X(\\tau)$ 求 $Y=\\int_a^b X(t)dt$ 的均值与方差',
            '给定平稳高斯过程的 $R_X(\\tau)$，求导数过程 $X\'(t)$ 的一维正态分布或密度',
            '求随机多项式/过程与导数过程的互相关或自相关',
        ],
        'quickStrategy': '求导先算 $-R\'\'(\\tau)$，求积分先算二重积分 $\\iint C(s,t)dsdt$；若过程是高斯过程，算完均值和方差后直接套正态分布！',
        'cases': [
            {
                'questionId': 'exam2022-填空-8',
                'label': '2022真题 · 填空8（指数相关均方积分方差）',
                'promptDigest': '设零均值宽平稳过程 $R_X(\\tau)=e^{-|\\tau|}$，$Y=\\int_0^1 X(t)dt$，求 $E(Y)$ 与 $D(Y)$。',
                'matchReason': '直接套用本格第 2、3 行（再联动第 11 格的对称降重公式 $\\int_0^T(T-u)C(u)du$）。',
                'usedLines': [2, 3, 4],
                'applySteps': [
                    {
                        'lineRef': '第2行：$EY=\\int_a^b g(t)m(t)dt$',
                        'action': '因 $m_X(t)=0$，故 $E(Y)=\\int_0^1 0\\,dt=0$，且 $C_X(\\tau)=R_X(\\tau)=e^{-|\\tau|}$。',
                        'result': '第一空 $E(Y)=0$。',
                    },
                    {
                        'lineRef': '第3行 + 第4行提示（用降重公式算二重积分）',
                        'action': '$D(Y)=\\int_0^1\\!\\int_0^1 e^{-|t-s|}dsdt=2\\int_0^1(1-u)e^{-u}du=2\\Bigl[-(1-u)e^{-u}-e^{-u}\\Bigr]_0^1=2\\bigl(-e^{-1}+2-1\\bigr)=2e^{-1}$。',
                        'result': '分部积分一次算出 $D(Y)=2/e$。',
                    },
                ],
                'finalAnswer': '$E[Y]=0$；$D(Y)=2/e$。',
                'pitfall': '积分 $\\int_0^1(1-u)e^{-u}du=1-1+e^{-1}=e^{-1}$，再乘前面的 2 得 $2/e$，别算错符号。',
            },
            {
                'questionId': 'exam2025-填空-6',
                'label': '2025真题 · 填空6（高斯过程导数的一维分布）',
                'promptDigest': '设零均值平稳正态过程 $X(t)$ 的自相关满足 $-R_X\'\'(0)=1$（如 $e^{-\\tau^2/2}$），求导数过程 $X\'(t)$ 的一维分布与密度。',
                'matchReason': '直接组合本格第 1 行（导数矩公式）与第 4 行（高斯保高斯性）。',
                'usedLines': [1, 4],
                'applySteps': [
                    {
                        'lineRef': '第1行：$m_{X\'}=m\'_X$；平稳时 $R_{X\'}(\\tau)=-R\'\'_X(\\tau)$',
                        'action': '$m_{X\'}(t)=0\'=0$；对 $R_X(\\tau)=e^{-\\tau^2/2}$ 求二阶导：$R\'_X(\\tau)=-\\tau e^{-\\tau^2/2}$，$R\'\'_X(\\tau)=(\\tau^2-1)e^{-\\tau^2/2}$，故 $\\mathrm{Var}(X\'(t))=R_{X\'}(0)=-R\'\'_X(0)=1$。',
                        'result': '算出导数过程均值 0、方差 1。',
                    },
                    {
                        'lineRef': '第4行：高斯的确定线性均方运算仍高斯',
                        'action': '因 $X(t)$ 是正态过程，其均方导数 $X\'(t)$ 仍为正态过程，故一维分布为标准正态 $N(0,1)$，密度 $\\dfrac{1}{\\sqrt{2\\pi}}e^{-x^2/2}$。',
                        'result': '完整写出分布与密度。',
                    },
                ],
                'finalAnswer': '$X\'(t)\\sim N(0,1)$，密度 $\\dfrac{1}{\\sqrt{2\\pi}}e^{-x^2/2}$。',
                'pitfall': '切勿漏掉 $R_{X\'}(\\tau)=-R\'\'_X(\\tau)$ 前面的负号，否则会算出负方差！',
            },
            {
                'questionId': 'exam2024-填空-4',
                'label': '2024真题 · 填空4（均方积分的期望与二阶矩）',
                'promptDigest': '已知过程 $X(t)$ 的均值与协方差函数，求均方积分 $Y=\\int_0^2 X(t)dt$（或带权积分）的期望与方差。',
                'matchReason': '直接按本格第 2、3 行交换期望与积分、对协方差做二重积分。',
                'usedLines': [2, 3],
                'applySteps': [
                    {
                        'lineRef': '第2行：$EY=\\int_a^b g(t)m(t)dt$',
                        'action': '把 $m(t)=0$ 代入积分得 $E(Y)=0$。',
                        'result': '第一空为 $0$。',
                    },
                    {
                        'lineRef': '第3行：$\\mathrm{Var}Y=\\int_a^b\\!\\int_a^b g(s)g(t)C(s,t)dsdt$',
                        'action': '按题干给定的 $C(s,t)$（如 $\\min(s,t)$ 或线性核）把区域 $[0,a]^2$ 沿 $s=t$ 分成上下两个三角形积分相加，求得数值 $4/3$。',
                        'result': '完成二重积分求方差。',
                    },
                ],
                'finalAnswer': '$0$；$4/3$。',
                'pitfall': '当 $C(s,t)=\\min(s,t)$ 时务必拆成 $s\\le t$ 与 $s>t$ 两块对称三角形（即 $2\\int_0^a\\!\\int_0^t s\\,dsdt=\\frac{a^3}{3}$），不可直接去掉 $\\min$。',
            },
        ],
    },
    {
        'blockId': 'core-stationary',
        'lineUsages': [
            '按三条核对宽平稳（二阶矩有限、均值常数、自相关只依赖时差 $\\tau=t-s$），对比严平稳定义。',
            '记住单向蕴含：严平稳+二阶矩 $\\Rightarrow$ 宽平稳；高斯过程才支持宽 $\\Rightarrow$ 严。',
            '写时间平均 $\\bar X_T$ 并套均值均方遍历充要判据 $\\mathrm{Var}\\bar X_T\\to 0$。',
            '直接套实宽平稳降重积分公式 $\\mathrm{Var}\\bar X_T=\\frac{2}{T^2}\\int_0^T(T-u)C(u)du$（注意用 $C=R-m^2$）。',
            '对称区间 $[-T,T]$ 把长度 $T$ 换 $2T$，且牢记「均值遍历 $\\not\\Rightarrow$ 相关遍历」。',
        ],
        'triggers': [
            '给宽平稳相关函数 $R_X(\\tau)=a+be^{-|\\tau|}$ 求方差 $D(X(t))$ 或极限均值',
            '证明平稳过程均值均方遍历（如 $R_X(\\tau)=e^{-|\\tau|}+\\frac{1}{2}\\cos\\omega\\tau$）',
            '比较宽平稳、严平稳、均值遍历与相关遍历的关系',
        ],
        'quickStrategy': '证明均值遍历最省力的办法就是算 $\\frac{2}{T^2}\\int_0^T(T-u)C_X(u)du\\to 0$；务必用协方差 $C_X(u)=R_X(u)-m^2$ 而不是 $R_X(u)$！',
        'cases': [
            {
                'questionId': 'exam2025-填空-4',
                'label': '2025真题 · 填空4（由宽平稳相关函数读方差）',
                'promptDigest': '设宽平稳过程自相关函数含常数项与衰减项（如 $R_X(\\tau)=4+5e^{-|\\tau|}$），求方差 $D(X(t))$。',
                'matchReason': '由本格第 1 行宽平稳性质（$R(0)=EX^2$）与衰减极限 $R(\\infty)=m^2$ 秒读方差。',
                'usedLines': [1, 4],
                'applySteps': [
                    {
                        'lineRef': '第1行：宽平稳下 $m$ 为常数、$R(\\tau)$ 仅依赖时差',
                        'action': '由 $R_X(0)=E[X(t)^2]=m^2+D(X)$，且若均值遍历/衰减部分趋 0，常驻常数项即 $m^2=4$（或按题干给定 $m$），代入 $D(X)=R_X(0)-m^2$。',
                        'result': '直接相减得 $D(X)=9-4=5$。',
                    },
                ],
                'finalAnswer': '$5$。',
                'pitfall': '切勿直接把 $R_X(0)$ 当方差——只要均值 $m\\ne 0$，必须减去 $m^2$！',
            },
            {
                'questionId': 'exam2020-计算-5',
                'label': '2020真题 · 计算5（衰减项＋随机相位正弦综合）',
                'promptDigest': '设 $X(t)=Y(t)+\\sin(\\omega t+\\Theta)$，$Y$ 零均值宽平稳且 $R_Y(\\tau)=e^{-|\\tau|}$，$\\Theta\\sim U(0,2\\pi)$ 与 $Y$ 独立，判平稳、均方微积分与均值遍历。',
                'matchReason': '综合运用本格第 1、3、4 行与第 9/10 格。',
                'usedLines': [1, 3, 4],
                'applySteps': [
                    {
                        'lineRef': '第1行：核对宽平稳三条件',
                        'action': '$E[\\sin(\\omega t+\\Theta)]=0\\Rightarrow m_X=0$；因 $Y$ 与 $\\Theta$ 独立且零均值，交叉项为 0，故 $R_X(\\tau)=R_Y(\\tau)+\\frac{1}{2}\\cos\\omega\\tau=e^{-|\\tau|}+\\frac{1}{2}\\cos\\omega\\tau$，只依赖时差且二阶矩有限，故宽平稳。',
                        'result': '确定宽平稳与精确自相关函数。',
                    },
                    {
                        'lineRef': '第4行：$\\mathrm{Var}\\bar X_T=\\frac{2}{T^2}\\int_0^T(T-u)C(u)du$',
                        'action': '因 $m_X=0$，$C_X(u)=e^{-u}+\\frac{1}{2}\\cos\\omega u$。逐项积分：第一项 $\\frac{2}{T^2}\\int_0^T(T-u)e^{-u}du=\\frac{2}{T}-\\frac{2(1-e^{-T})}{T^2}\\to 0$；第二项 $\\frac{1}{T^2}\\int_0^T(T-u)\\cos\\omega u\\,du=\\frac{1-\\cos\\omega T}{\\omega^2 T^2}\\to 0$（$\\omega\\ne 0$）。',
                        'result': '$\\mathrm{Var}\\bar X_T\\to 0$，证毕均值均方遍历！（同时因 $e^{-|\\tau|}$ 在 0 有尖点，均方连续可积但不可微。）',
                    },
                ],
                'finalAnswer': '宽平稳，$m=0,\\ R_X(\\tau)=e^{-|\\tau|}+\\frac{1}{2}\\cos\\omega\\tau$；均方连续、有限区间可积、不可微；均值均方遍历。',
                'pitfall': '叠加光滑的 $\\sin(\\omega t+\\Theta)$ 救不了 $e^{-|\\tau|}$ 在 $\\tau=0$ 的尖点，因此合过程仍然均方不可导！',
            },
        ],
    },
    {
        'blockId': 'core-trig',
        'lineUsages': [
            '遇到 $X_t=A\\sin t+B\\cos t$（2022/2024 连续考大题）：直接套 $R=v\\cos\\tau$、导数 $X\'_t=A\\cos t-B\\sin t$ 及连/导/积/均值遍历全套结论。',
            '遇到 $Z_t=A\\cos(\\omega t+\\Theta)+B$（2023/2025 连续考大题）：直接套 $m=EB$ 与 $R=\\frac{EA^2}{2}\\cos\\omega\\tau+EB^2$。',
            '直接写出时间平均 $=B$ 与时间相关 $=\\frac{A^2}{2}\\cos\\omega\\tau+B^2$，对比统计量一秒判断均值/相关是否遍历。',
        ],
        'triggers': [
            '大题出现 $X(t)=A\\sin t+B\\cos t$（$A,B$ 零均值不相关同方差 $v$ 或 $\\sigma^2$）',
            '大题出现 $X(t)=A\\cos(\\omega t+\\Theta)$ 或 $A\\cos(t+\\Theta)+B$（$\\Theta\\sim U(0,2\\pi)$）',
            '连环问：求 $m,R$（或导数过程）→ 均方连/导/积 → 均值与相关遍历性',
        ],
        'quickStrategy': '一页纸最值钱的大题模板之一：有随机直流项 $B$ 时时间均值留下 $B$（均值不遍历）；无 $B$ 但振幅 $A$ 随机时均值遍历、时间相关留下 $A^2/2$（相关不遍历）。',
        'cases': [
            {
                'questionId': 'exam2024-计算-4',
                'label': '2024真题 · 计算4（录音 22:24 模板原题）',
                'promptDigest': '设 $X(t)=A\\sin t+B\\cos t$，$EA=EB=EAB=0$，$EA^2=EB^2=\\sigma^2$。(1) 求 $X\'(t)$ 的均值与相关；(2) 判均方连续/可微/可积；(3) 判均值均方遍历。',
                'matchReason': '本格第 1 行即为此题（及 2022 计算4）的完整模板。',
                'usedLines': [1],
                'applySteps': [
                    {
                        'lineRef': '第1行：$R=v\\cos\\tau,\\ X\'_t=A\\cos t-B\\sin t$',
                        'action': '先算原过程：$m_X=0$，$R_X(s,t)=\\sigma^2(\\sin s\\sin t+\\cos s\\cos t)=\\sigma^2\\cos(t-s)$。因 $R_X(\\tau)=\\sigma^2\\cos\\tau$ 无穷次可导，故 $X\'(t)=A\\cos t-B\\sin t$，$m_{X\'}=0$，$R_{X\'}(\\tau)=-R_X\'\'(\\tau)=\\sigma^2\\cos\\tau$。',
                        'result': '准确回答原卷第(1)问导数过程的均值与自相关。',
                    },
                    {
                        'lineRef': '第1行：均方连／导／积、均值遍历',
                        'action': '$R_X(\\tau)=\\sigma^2\\cos\\tau$ 处处光滑连续 $\\Rightarrow$ 均方连续、均方可微、任意有限区间均方可积；均值时间平均方差 $\\mathrm{Var}\\bar X_T=\\frac{2\\sigma^2}{T^2}\\int_0^T(T-u)\\cos u\\,du=\\frac{2\\sigma^2(1-\\cos T)}{T^2}\\to 0$，故均值均方遍历。',
                        'result': '完整覆盖第(2)(3)问。',
                    },
                ],
                'finalAnswer': '$m_{X\'}=0,\\ R_{X\'}(s,t)=\\sigma^2\\cos(t-s)$；均方连续、可微、任意有限区间可积；均值均方遍历。',
                'pitfall': '原解答勘误：2024 附带答案把第(1)问错答成原过程平稳性且漏写了 $\\sigma^2$！务必按原题作答并保留 $\\sigma^2$。',
            },
            {
                'questionId': 'exam2025-计算-4',
                'label': '2025真题 · 计算4（随机直流 $B$ 破坏均值遍历）',
                'promptDigest': '设 $X(t)=A\\cos(t+\\Theta)+B$ 相互独立，$A\\sim N(1,1)$，$\\Theta\\sim U(0,2\\pi)$，$f_B(x)=|x|\\ (|x|<1)$，求 $m,R$、宽平稳、时间均值/相关与均值遍历性。',
                'matchReason': '直接对应本格第 2、3 行的 $Z_t=A\\cos(\\omega t+\\Theta)+B$ 完整模板。',
                'usedLines': [2, 3],
                'applySteps': [
                    {
                        'lineRef': '第2行：$m=EB$，$R=\\frac{EA^2}{2}\\cos\\omega\\tau+EB^2$',
                        'action': '先算三个随机变量矩：$A\\sim N(1,1)\\Rightarrow EA^2=\\mathrm{Var}A+(EA)^2=1+1=2$；$f_B(x)=|x|$ 偶函数 $\\Rightarrow EB=0$，$EB^2=\\int_{-1}^1 x^2|x|dx=2\\int_0^1 x^3dx=\\frac{1}{2}$。代入第 2 行得 $m=0$，$R_X(\\tau)=\\frac{2}{2}\\cos\\tau+\\frac{1}{2}=\\cos\\tau+\\frac{1}{2}$，故宽平稳。',
                        'result': '秒得 $m=0,\\ R_X(\\tau)=\\cos\\tau+1/2$。',
                    },
                    {
                        'lineRef': '第3行：时间均值 $B$；时间相关 $\\frac{A^2}{2}\\cos\\omega\\tau+B^2$；随机直流使均值不遍历',
                        'action': '计算时间平均 $\\langle X\\rangle=\\lim_{T\\to\\infty}\\frac{1}{2T}\\int_{-T}^T[A\\cos(t+\\Theta)+B]dt=B$（非退化随机变量，$\\mathrm{Var}(B)=1/2\\ne 0$，不收敛到常数 $m=0$）；时间相关 $=\\frac{A^2}{2}\\cos\\tau+B^2$。',
                        'result': '明确结论：均值不各态历经！',
                    },
                ],
                'finalAnswer': '$m=0$；$R_X(\\tau)=\\cos\\tau+\\frac{1}{2}$；宽平稳；时间均值 $B$；时间相关 $\\frac{A^2}{2}\\cos\\tau+B^2$；均值不各态历经。',
                'pitfall': '原解答勘误：2025 解答把 $1/2+\\cos\\tau$ 漏打斜线印成了 `12+cos τ`，常数项应是 $EB^2=1/2$！',
            },
            {
                'questionId': 'exam2023-计算-5',
                'label': '2023真题 · 计算5（均值遍历、相关不遍历）',
                'promptDigest': '设 $X(t)=A\\cos(\\omega t+\\Theta)$，$A\\sim N(0,\\sigma^2)$ 与 $\\Theta\\sim U(0,2\\pi)$ 独立，判宽平稳、均方性质、均值遍历与相关遍历。',
                'matchReason': '直接对应本格第 2、3 行取 $B=0$ 的情形。',
                'usedLines': [2, 3],
                'applySteps': [
                    {
                        'lineRef': '第2行：$m=EB=0$，$R=\\frac{EA^2}{2}\\cos\\omega\\tau$',
                        'action': '由 $EA^2=\\sigma^2,\\ B=0$ 直接得 $m_X=0$，$R_X(\\tau)=\\frac{\\sigma^2}{2}\\cos(\\omega\\tau)$，宽平稳且均方连续、可导、有限区间可积。',
                        'result': '拿到精确相关函数 $\\frac{\\sigma^2}{2}\\cos(\\omega\\tau)$。',
                    },
                    {
                        'lineRef': '第3行：时间均值 0（均值遍历）；时间相关 $\\frac{A^2}{2}\\cos\\omega\\tau$（随机 $A^2$ 致相关不遍历）',
                        'action': '当 $\\omega\\ne 0$ 时，时间平均 $\\frac{1}{2T}\\int_{-T}^T A\\cos(\\omega t+\\Theta)dt=\\frac{A\\cos\\Theta\\sin(\\omega T)}{\\omega T}\\xrightarrow{L^2}0=m_X$（均值均方遍历）；但时间相关极限为 $\\frac{A^2}{2}\\cos(\\omega\\tau)$，方差 $\\frac{\\mathrm{Var}(A^2)}{4}\\cos^2(\\omega\\tau)=\\frac{\\sigma^4}{2}\\cos^2(\\omega\\tau)\\not\\equiv 0$（$\\sigma^2>0$），故相关不遍历。',
                        'result': '清晰区分「均值遍历」与「相关不遍历」。',
                    },
                ],
                'finalAnswer': '$\\omega\\ne 0,\\sigma^2>0$：$m=0,\\ R_X(\\tau)=\\frac{\\sigma^2}{2}\\cos(\\omega\\tau)$；均方连/导/积；均值均方遍历，相关不遍历。',
                'pitfall': '原解答两处勘误：2023 解答把 $R_X(\\tau)$ 错写成 $\\frac{\\sigma^2}{2\\pi}\\cos(\\omega\\tau)$（多除了 $\\pi$），且第(3)问三角展开写错！',
            },
        ],
    },
    {
        'blockId': 'core-spectrum',
        'lineUsages': [
            '记住维纳–辛钦傅里叶变换对：正变换无系数，逆变换带 $1/(2\\pi)$。',
            '见到指数相关 $R(\\tau)=\\sigma^2 e^{-\\alpha|\\tau|}$ 立刻写出洛伦兹型功率谱 $S(\\omega)=\\frac{2\\alpha\\sigma^2}{\\alpha^2+\\omega^2}$。',
            '线性时不变系统或微分算子输出直接用 $S_Y(\\omega)=|H(i\\omega)|^2 S_X(\\omega)$（常数/余弦相关含冲击谱线）。',
        ],
        'triggers': [
            '由指数衰减相关 $R(\\tau)=\\sigma^2 e^{-\\alpha|\\tau|}$（如 OU 过程、随机电报）求功率谱密度 $S_X(\\omega)$',
            '线性系统或 $Y=X+X\'$ 求输出相关函数/功率谱关系',
            '由功率谱反推方差 $D(X)=R(0)=\\frac{1}{2\\pi}\\int_{-\\infty}^{\\infty} S(\\omega)d\\omega$',
        ],
        'quickStrategy': '本格为第 4 章谱分析基础补全：指数相关直接套第 2 行，微分算子 $\\frac{d}{dt}$ 对应频域乘 $i\\omega$，所以 $R_{X\'}=-R\'\'$ 恰好对应 $|i\\omega|^2=\\omega^2$！',
        'cases': [
            {
                'questionId': 'selected-ch4-12',
                'label': '精选习题 Ch4·12（指数相关与谱/均值积分对照）',
                'promptDigest': '零均值平稳过程 $R_X(\\tau)=e^{-2\\lambda|\\tau|}$（同 2025 随机电报相关），求对称平均 $Y=\\frac{1}{2T}\\int_{-T}^T X(t)dt$ 的二阶矩，并对照其功率谱。',
                'matchReason': '同型指数衰减相关 $e^{-\\alpha|\\tau|}$ 是本格第 2 行最经典的谱变换载体。',
                'usedLines': [1, 2],
                'applySteps': [
                    {
                        'lineRef': '第2行：$R=\\sigma^2 e^{-\\alpha|\\tau|}\\longleftrightarrow S=\\frac{2\\alpha\\sigma^2}{\\alpha^2+\\omega^2}$',
                        'action': '对照 $\\sigma^2=1,\\ \\alpha=2\\lambda$，立得功率谱 $S_X(\\omega)=\\dfrac{4\\lambda}{4\\lambda^2+\\omega^2}$（在 $\\omega=0$ 处 $S_X(0)=1/\\lambda$）。',
                        'result': '同时验证逆变换 $R_X(0)=\\frac{1}{2\\pi}\\int_{-\\infty}^\\infty\\frac{4\\lambda}{4\\lambda^2+\\omega^2}d\\omega=1$。',
                    },
                    {
                        'lineRef': '第1行 + 第11格对称区间降重公式',
                        'action': '对称时间平均的二阶矩 $EY^2=\\frac{2}{(2T)^2}\\int_0^{2T}(2T-u)e^{-2\\lambda u}du=\\dfrac{1}{2\\lambda T}-\\dfrac{1-e^{-4\\lambda T}}{8\\lambda^2 T^2}$（随 $T\\to\\infty$ 以 $\\frac{S_X(0)}{2T}$ 速率趋 0）。',
                        'result': '把时域积分与频域零频谱密度 $S_X(0)$ 完全贯通。',
                    },
                ],
                'finalAnswer': '$EY=0$；$EY^2=\\dfrac{1}{2\\lambda T}-\\dfrac{1-e^{-4\\lambda T}}{8\\lambda^2 T^2}$；对应功率谱 $S_X(\\omega)=\\dfrac{4\\lambda}{4\\lambda^2+\\omega^2}$。',
                'pitfall': '原习题集勘误：注意是区间长度 $2T$，分母应为 $2\\lambda T$ 与 $8\\lambda^2 T^2$；且本格对余弦/常数相关需用 $\\delta$ 谱线，不能直接硬套普通可积公式。',
            },
            {
                'questionId': 'selected-ch4-14',
                'label': '精选习题 Ch4·14（$Y=X+X\'$ 算子与谱关系）',
                'promptDigest': '设零均值平稳过程 $R_X(\\tau)=e^{-\\tau^2}$，判断均方微积分并求线性组合 $Y(t)=X(t)+X\'(t)$ 的自相关函数 $R_Y(\\tau)$。',
                'matchReason': '展示本格第 3 行线性算子 $H(i\\omega)=1+i\\omega$ 与时域公式 $R_Y(\\tau)=R_X(\\tau)-R_X\'\'(\\tau)$ 的一一对应。',
                'usedLines': [1, 3],
                'applySteps': [
                    {
                        'lineRef': '第3行：线性系统 $S_Y=|H(i\\omega)|^2 S_X$',
                        'action': '算子 $Y=X+X\'$ 的频率响应 $H(i\\omega)=1+i\\omega$，故 $|H(i\\omega)|^2=1+\\omega^2$，即 $S_Y(\\omega)=S_X(\\omega)+\\omega^2 S_X(\\omega)$。',
                        'result': '由傅里叶逆变换立刻看出时域对应 $R_Y(\\tau)=R_X(\\tau)-R_X\'\'(\\tau)$（交叉项 $R_{XX\'}+R_{X\'X}=R\'-R\'=0$ 相互抵消！）。',
                    },
                    {
                        'lineRef': '代入 $R_X(\\tau)=e^{-\\tau^2}$ 算二阶导',
                        'action': '$R_X\'(\\tau)=-2\\tau e^{-\\tau^2}$，$R_X\'\'(\\tau)=(4\\tau^2-2)e^{-\\tau^2}$，于是 $R_Y(\\tau)=e^{-\\tau^2}-(4\\tau^2-2)e^{-\\tau^2}=(3-4\\tau^2)e^{-\\tau^2}$。',
                        'result': '既快又不易算错交叉项符号。',
                    },
                ],
                'finalAnswer': '均方连续、有限区间可积、可导；$R_Y(\\tau)=R_X(\\tau)-R_X\'\'(\\tau)=(3-4\\tau^2)e^{-\\tau^2}$。',
                'pitfall': '实宽平稳过程与自身导数的互相关 $R_{XX\'}(\\tau)$ 和 $R_{X\'X}(\\tau)$ 符号相反（奇函数），相加恰好抵消，别算成加倍！',
            },
        ],
    },
    {
        'blockId': 'core-markov',
        'lineUsages': [
            '写一步转移矩阵 $P$ 后立刻查「每行非负且行和 $=1$」，多步用 $P^n$，行分布左乘 $\\alpha_n=\\alpha_0 P^n$。',
            '求多时刻联合概率：中间未指定时刻用矩阵幂 $P^m$，已指定时刻逐段相乘。',
            '直接照套三步联合概率展开式 $\\alpha_i (P^m)_{ij}(P^{n-m})_{jk}$，切勿漏乘初始概率 $\\alpha_i$。',
            '三大建模场景起手口诀：传球（列可传对象）、换球（列甲盒红球数 $\\pm 1$ 与不变）、天气（固定状态顺序）。',
        ],
        'triggers': [
            '「两盒换球」「三人/四人传球」「晴雨天气」要求写状态空间与一步转移矩阵 $P$',
            '求指定多时刻联合概率 $P(X_0=i,X_2=j,X_3=k)$ 或无条件分布 $\\alpha_2=\\alpha_0 P^2$',
            '填空问传球 $n$ 步后回到原人手里的概率',
        ],
        'quickStrategy': '马氏链建模先定状态空间并逐行验和 $=1$；算多时刻概率记住「有初始随机分盒就乘 $\\alpha_i$，跳 $m$ 步查 $(P^m)_{ij}$ 不是 $p_{ij}^m$」。',
        'cases': [
            {
                'questionId': 'exam2024-计算-5',
                'label': '2024真题 · 计算5（录音精讲两盒换球大题）',
                'promptDigest': '2红4白共6球随机分放甲乙两盒各3球，每次各抽1球互换，记 $X_n$ 为第 $n$ 次后甲盒红球数。求 $P$、平稳/极限分布及 $P(X_0=1,X_2=2,X_3=1)$。',
                'matchReason': '录音 22:54–28:50 重点精讲，直接套用本格第 1–4 行。',
                'usedLines': [1, 2, 3, 4],
                'applySteps': [
                    {
                        'lineRef': '第4行：换球列红数 $\\pm 1$ 及不变；第1行：末查行和 $=1$',
                        'action': '红球总共 2 个，故 $E=\\{0,1,2\\}$。当甲有 $i$ 红 $3-i$ 白时，乙有 $2-i$ 红 $1+i$ 白：$p_{i,i+1}=\\frac{(3-i)(2-i)}{9}$，$p_{i,i-1}=\\frac{i(i+1)}{9}$，$p_{ii}=1-p_{i,i+1}-p_{i,i-1}$。得 $P=\\begin{pmatrix}1/3&2/3&0\\\\2/9&5/9&2/9\\\\0&2/3&1/3\\end{pmatrix}$，三行和均为 1。',
                        'result': '写出精确一步转移矩阵并验和通过。',
                    },
                    {
                        'lineRef': '第2、3行：$P(X_0=1,X_2=2,X_3=1)=\\alpha_1 (P^2)_{12} p_{21}$',
                        'action': '随机分盒初态为超几何分布：$\\alpha_1=P(X_0=1)=\\frac{\\binom{2}{1}\\binom{4}{2}}{\\binom{6}{3}}=\\frac{3}{5}$；算矩阵乘法得 $(P^2)_{12}=\\frac{2}{9}\\cdot 0+\\frac{5}{9}\\cdot\\frac{2}{9}+\\frac{2}{9}\\cdot\\frac{1}{3}=\\frac{16}{81}$；$p_{21}=\\frac{2}{3}$。三者相乘 $=\\frac{3}{5}\\cdot\\frac{16}{81}\\cdot\\frac{2}{3}=\\frac{32}{405}$。',
                        'result': '精确得出 $32/405$（另解 $\\pi P=\\pi$ 得 $\\pi=(1/5,3/5,1/5)$）。',
                    },
                ],
                'finalAnswer': '$P=\\begin{pmatrix}1/3&2/3&0\\\\2/9&5/9&2/9\\\\0&2/3&1/3\\end{pmatrix}$；$\\pi=(1/5,3/5,1/5)$；$P(X_0=1,X_2=2,X_3=1)=\\dfrac{32}{405}$。',
                'pitfall': '两大高发坑：① 漏乘随机分盒的初始概率 $\\alpha_1=3/5$；② 把两步转移 $(P^2)_{12}=16/81$ 误算成 $(p_{12})^2=(2/9)^2$。',
            },
            {
                'questionId': 'exam2025-填空-7',
                'label': '2025真题 · 填空7（三人等概率传球）',
                'promptDigest': '甲乙丙三人等概率向另外两人传球，求传球 3 次后球回到最初发球人手中的概率。',
                'matchReason': '直接套用本格第 1、4 行传球建模与 3 步转移矩阵幂（或路径计数）。',
                'usedLines': [1, 4],
                'applySteps': [
                    {
                        'lineRef': '第4行：传球列可传对象；第1行：$P^{(3)}=P^3$',
                        'action': '状态为持球人 $\\{1,2,3\\}$，不能传给自己故对角为 0，其余为 $1/2$：$P=\\begin{pmatrix}0&1/2&1/2\\\\1/2&0&1/2\\\\1/2&1/2&0\\end{pmatrix}$。',
                        'result': '写出 3 阶对称转移矩阵。',
                    },
                    {
                        'lineRef': '第1行：算 $(P^3)_{11}$',
                        'action': '路径法/矩阵幂：$1\\to 2\\to 3\\to 1$ 与 $1\\to 3\\to 2\\to 1$ 两条合法 3 步回路，每条概率 $(1/2)^3=1/8$，故 $(P^3)_{11}=2\\times\\frac{1}{8}=\\frac{1}{4}$。',
                        'result': '秒得 $1/4$。',
                    },
                ],
                'finalAnswer': '$1/4$。',
                'pitfall': '注意教材习题五 8 是「四人传球」（非对角 $1/3$，三步返初态 $2/9$），而 2025 真题是「三人传球」（$1/4$），考场别背错人数！',
            },
            {
                'questionId': 'ch5-20',
                'label': '教材习题五 20（行分布左乘推进）',
                'promptDigest': '给定 3 状态转移矩阵 $P$ 及初始分布 $\\alpha_0$，求 $P^2$、第 2 步分布 $\\alpha_2$ 及指定联合概率。',
                'matchReason': '直接练习本格第 1 行 $\\alpha_n=\\alpha_0 P^n$ 的左乘方向。',
                'usedLines': [1, 2],
                'applySteps': [
                    {
                        'lineRef': '第1行：行出发列到达，$\\alpha_n=\\alpha_0 P^n$',
                        'action': '先算矩阵乘法 $P^2=P\\cdot P$（每算完一行检查行和 $=1$）；再把初始分布写成行向量从**左边**乘以 $P^2$，得 $\\alpha_2=\\alpha_0 P^2$。',
                        'result': '保证分布推进方向不写反，每一步行和恒为 1。',
                    },
                ],
                'finalAnswer': '按 $\\alpha_2=\\alpha_0 P^2$ 左乘推进，验算各分量和为 $1$（详见教材习题五 20 完整数值）。',
                'pitfall': '马氏链转移矩阵按「行和为 1」书写，因此状态分布必须作为行向量**左乘** $P^n$，不能右乘。',
            },
        ],
    },
    {
        'blockId': 'core-classification',
        'lineUsages': [
            '第一步：由 $P$ 画所有正概率有向边，划分互通类并挑出「出不去的闭类」，写出标准分解 $E=N\\cup C_1\\cup\\cdots$。',
            '第二步：求各闭类周期 $d(i)=\\gcd\\{n\\ge 1:(P^n)_{ii}>0\\}$（有自环直接 $d=1$，互通类同周期）。',
            '第三步：解 $\\pi P=\\pi,\\sum\\pi_j=1$；单闭类唯一 $\\pi$，多闭类必是各闭类平稳分布的凸组合。',
            '第四步：判断极限分布与遍历性——吸收链 $P^n$ 各行趋 $\\delta_4$，但按课件定义 5.2.6（要求 $\\pi_j>0$）全链非遍历。',
        ],
        'triggers': [
            '压轴大题给 4～7 阶转移矩阵 $P$：画状态转移图 → 分类各状态性质 → 分解状态空间 → 求平稳/极限分布与遍历性',
            '出现有向图含吸收态（某行对角为 1）或含多个常返闭类',
            '问周期 $d(i)$、常返/瞬态或平稳分布是否唯一',
        ],
        'quickStrategy': '录音 36:14 明确锁定「最后一个大题最固定」！严格按「图 → 互通类/闭类 → 瞬态/正常返 → 周期 → $\\pi$ → 极限与课件遍历定义」六步写满采分点。',
        'cases': [
            {
                'questionId': 'exam2025-计算-5',
                'label': '2025真题 · 计算5（吸收链压轴＝2020/习题24）',
                'promptDigest': '4 状态链 $P=[[1/3,2/3,0,0],[1/2,0,1/2,0],[0,0,3/4,1/4],[0,0,0,1]]$，画图、分类、分解状态空间、判遍历性并求平稳与极限分布。',
                'matchReason': '2020 与 2025 两度原矩阵压轴，本格第 1–4 行逐句对应。',
                'usedLines': [1, 2, 3, 4],
                'applySteps': [
                    {
                        'lineRef': '第1行：画正概率边 → 互通/闭类，$E=N\\cup C_1$',
                        'action': '边表：$1\\leftrightarrow 2$，$2\\to 3$，$3\\to 4$，自环 $1,3,4$。互通类为 $\\{1,2\\},\\{3\\},\\{4\\}$；只有 $\\{4\\}$ 无出边是闭类，故 $4$ 为吸收正常返态，$1,2,3$ 可离开且无法返回均为瞬态。标准分解 $N=\\{1,2,3\\},\\ C_1=\\{4\\}$。',
                        'result': '完成转移图、状态分类与标准分解。',
                    },
                    {
                        'lineRef': '第2、3行：周期与 $\\pi P=\\pi$',
                        'action': '状态 4 有自环故 $d(4)=1$。解 $\\pi P=\\pi$：由第 1、2 列得 $\\pi_1=\\pi_2=0$，第 3 列得 $\\pi_3=0$，归一得唯一平稳分布 $\\pi=(0,0,0,1)=\\delta_4$。',
                        'result': '唯一平稳分布 $\\pi=(0,0,0,1)$。',
                    },
                    {
                        'lineRef': '第4行：吸收链极限与课件定义 5.2.6 辨析',
                        'action': '因有限链终必离开瞬态进入吸收态 4，$P^n$ 每一行都收敛到 $(0,0,0,1)$；但按本课程 PPT 定义 5.2.6，遍历链要求对一切 $j$ 有 $\\pi_j>0$，而这里 $\\pi_1=\\pi_2=\\pi_3=0$，故全链非遍历（仅状态 4 单独为遍历态）。',
                        'result': '先写课程定义，再同时写出「$P^n$ 各行趋 $\\delta_4$」与「按 $\\pi_j>0$ 定义全链非遍历」，万无一失！',
                    },
                ],
                'finalAnswer': '$N=\\{1,2,3\\},\\ C_1=\\{4\\}$；4 为吸收非周期正常返态；唯一平稳分布 $\\pi=(0,0,0,1)$ 且 $P^n$ 各行 $\\to\\pi$；按课件定义 5.2.6 全链非遍历。',
                'pitfall': '原解答勘误：2025 附带答案把整条吸收链称为“遍历”，与课程 PPT 定义 5.2.6 冲突；务必按本格第 4 行把两个结论分句写明。',
            },
            {
                'questionId': 'exam2023-计算-6',
                'label': '2023真题 · 计算6（双常返闭类平稳分布族）',
                'promptDigest': '4 状态链 $E=\\{0,1,2,3\\}$，0、1 互通闭类（各 $1/2$），3 为吸收态，2 以 $1/4$ 跳向每个状态。分类分解并求全部平稳分布。',
                'matchReason': '专门演练本格第 3 行「多闭类为各类 $\\pi$ 的凸组合」。',
                'usedLines': [1, 2, 3],
                'applySteps': [
                    {
                        'lineRef': '第1、2行：找闭类与周期',
                        'action': '互通类 $\\{0,1\\}$、$\\{2\\}$、$\\{3\\}$；其中 $C_1=\\{3\\}$ 与 $C_2=\\{0,1\\}$ 均为有限不可约闭类（均有自环，周期 1，全正常返），$N=\\{2\\}$ 可跳往闭类无法返回故为瞬态。',
                        'result': '分解 $E=N\\cup C_1\\cup C_2$。',
                    },
                    {
                        'lineRef': '第3行：多闭类为各类 $\\pi$ 的凸组合',
                        'action': '瞬态必有 $\\pi_2=0$。在 $C_2=\\{0,1\\}$ 上平稳分布为 $(1/2,1/2,0,0)$，在 $C_1=\\{3\\}$ 上为 $(0,0,0,1)$。取权重 $2k\\in[0,1]$ 作凸组合，得全部平稳分布 $\\pi=(k,k,0,1-2k)\\ (0\\le k\\le 1/2)$。',
                        'result': '无穷多个平稳分布，不漏参数范围 $0\\le k\\le 1/2$！',
                    },
                ],
                'finalAnswer': '$N=\\{2\\},\\ C_1=\\{3\\},\\ C_2=\\{0,1\\}$（均非周期正常返）；全部平稳分布 $\\pi=(k,k,0,1-2k),\\ 0\\le k\\le 1/2$。',
                'pitfall': '切勿误以为平稳分布总是唯一的——只要存在 2 个及以上常返闭类，平稳分布必有无穷多个（凸组合）。',
            },
            {
                'questionId': 'exam2022-计算-5',
                'label': '2022真题 · 计算5（七状态链与周期 3 闭类）',
                'promptDigest': '7 状态链 $E=\\{1,\\dots,7\\}$，状态 1 可离开，2→3→4→2 构成确定 3 圈，5、6、7 互通且有自环。画图、分类并分解状态空间。',
                'matchReason': '同时演练本格第 1 行多闭类分解与第 2 行周期 $d(i)=\\gcd$ 计算。',
                'usedLines': [1, 2],
                'applySteps': [
                    {
                        'lineRef': '第1行：画正概率边 → 找闭类与瞬态',
                        'action': '由 $P$ 读边：1 有边出到 3、4、5 且无边回 1，故 $N=\\{1\\}$ 瞬态；$C_1=\\{2,3,4\\}$ 封闭互通正常返；$C_2=\\{5,6,7\\}$ 封闭互通正常返。',
                        'result': '标准分解 $E=\\{1\\}\\cup\\{2,3,4\\}\\cup\\{5,6,7\\}$。',
                    },
                    {
                        'lineRef': '第2行：$d(i)=\\gcd\\{n\\ge 1:(P^n)_{ii}>0\\}$；自环 $\\Rightarrow d=1$',
                        'action': '在 $C_1=\\{2,3,4\\}$ 中唯一回路为 $2\\to 3\\to 4\\to 2$，返回步数只能是 $3,6,9,\\dots$，故 $d=3$；在 $C_2=\\{5,6,7\\}$ 中 5、7 均有自环，故 $d=1$（互通类同周期，因此 6 也是周期 1）。',
                        'result': '清晰区分周期 3 闭类与非周期闭类。',
                    },
                ],
                'finalAnswer': '$N=\\{1\\}$（瞬态）；$C_1=\\{2,3,4\\}$（正常返，周期 3）；$C_2=\\{5,6,7\\}$（正常返，周期 1）。',
                'pitfall': '注意状态 6 虽然自己没有自环，但它与有自环的 5、7 互通，由「互通类同周期」直接得 $d(6)=1$！',
            },
        ],
    },
    {
        'blockId': 'core-traps',
        'lineUsages': [
            '选择题问「严平稳是否一定宽平稳」：立刻用随机 Cauchy 常量反例（无二阶矩）否决！',
            '问「宽平稳是否一定严平稳」或「边缘正态是否一定高斯过程」：直接双双否决！',
            '问「维纳过程是否平稳」：牢记增量平稳但过程本身方差 $\\sigma^2 t$ 不平稳。',
            '问「存在平稳分布是否保证 $P^n$ 收敛/遍历」：立刻用两态必互换矩阵 $\\begin{pmatrix}0&1\\\\1&0\\end{pmatrix}$（周期 2）否决！',
            '问「白噪声是否一定是马氏过程」：区分二阶不相关（不保马氏）与独立白噪声。',
        ],
        'triggers': [
            '选择题出现「下列说法正确/错误的是」概念辨析题',
            '出现「严平稳 $\\Rightarrow$ 宽平稳」「存在平稳分布 $\\Rightarrow$ 有极限分布」等绝对化判断',
            '出现白噪声、平稳过程与马尔可夫过程的相互蕴含判断',
        ],
        'quickStrategy': '选择题拿不准时直接按这六条反例逐条“一票否决”，30 秒排除 2～3 个错误选项。',
        'cases': [
            {
                'questionId': 'exam2023-选择-8',
                'label': '2023真题 · 选择8（严平稳未必宽平稳）',
                'promptDigest': '关于严平稳与宽平稳关系的四个命题中，辨析「严平稳过程一定是宽平稳过程」的正误。',
                'matchReason': '直接命中本格第 1 行第 ① 条一票否决（2021 选择9 同考点）。',
                'usedLines': [1],
                'applySteps': [
                    {
                        'lineRef': '第1行：① 严平稳未必有二阶矩（随机 Cauchy 常量）',
                        'action': '取 $X(t)\\equiv Z$，其中 $Z$ 服从 Cauchy 分布，则所有有限维分布显然平移不变（严平稳），但 $E[Z^2]=\\infty$ 不满足宽平稳必需的二阶矩有限条件。',
                        'result': '一秒否决「严平稳必宽平稳」，必须补上「二阶矩有限」条件。',
                    },
                ],
                'finalAnswer': '严平稳不保证二阶矩有限，故未必宽平稳（选 A）。',
                'pitfall': '教材里常见“严平稳⇒宽平稳”的省略说法都暗含二阶矩存在；考题专门考这个隐藏前提！',
            },
            {
                'questionId': 'exam2023-选择-10',
                'label': '2023真题 · 选择10（周期 2 链有 $\\pi$ 但无极限）',
                'promptDigest': '两状态转移矩阵 $P=\\begin{pmatrix}0&1\\\\1&0\\end{pmatrix}$，求平稳分布并判断极限分布是否存在（对照教材习题五 5）。',
                'matchReason': '直接对应本格第 4 行第 ⑤ 条反例。',
                'usedLines': [4],
                'applySteps': [
                    {
                        'lineRef': '第4行：⑤ $\\pi$ 存在未必 $P^n$ 收敛（两态必互换，周期 2）',
                        'action': '解 $\\pi P=\\pi$ 得 $\\pi_1=\\pi_2=1/2$，平稳分布存在且唯一；但 $P^{2k}=I,\\ P^{2k+1}=P$ 交替震荡不收敛，因为两状态周期 $d=2$。',
                        'result': '秒答平稳分布 $(1/2,1/2)$，同时确认「$\\pi$ 存在 $\\not\\Rightarrow$ 极限分布存在」。',
                    },
                ],
                'finalAnswer': '平稳分布 $(1/2,1/2)$（选 C）；$P^n$ 周期震荡不收敛。',
                'pitfall': '切勿看到解出了唯一 $\\pi$ 就顺手写「极限分布为 $\\pi$」——必须验证非周期（$d=1$）！',
            },
            {
                'questionId': 'exam2025-选择-10',
                'label': '2025真题 · 选择10（白噪声与马氏/平稳辨析）',
                'promptDigest': '判断白噪声过程与宽平稳、马尔可夫过程之间的蕴含关系。',
                'matchReason': '直接对应本格第 5 行第 ⑥ 条。',
                'usedLines': [5],
                'applySteps': [
                    {
                        'lineRef': '第5行：⑥ 白噪声若仅指不相关，不能保证马氏性',
                        'action': '零均值、同方差且不同时刻不相关的白噪声满足宽平稳定义；但如果未声明各时刻相互独立（或联合高斯），不相关无法推出条件分布只依赖最近时刻，故不保证马氏性。',
                        'result': '按课程命题意图锁定宽平稳选项 A，并清晰记住独立 vs 仅不相关的分界。',
                    },
                ],
                'finalAnswer': '命题意图选 A（宽平稳过程）；白噪声若仅指二阶不相关不保证马氏性。',
                'pitfall': '平稳过程与马氏过程互不蕴含：既存在平稳非马氏，也存在马氏非平稳（如维纳过程）。',
            },
        ],
    },
]


def build():
    preset = json.loads((DIST / 'content/exam-core-b5.json').read_text(encoding='utf-8-sig'))
    exams, qmap = load_valid_question_ids()
    audio_items = {i['questionId']: i for i in exams.get('audioPriorityBank', {}).get('items', [])}

    flat_preset = []
    for side, page in enumerate(preset['pages']):
        for b in page:
            flat_preset.append((side, b))
    assert len(flat_preset) == len(BLOCK_SPECS) == 16, (len(flat_preset), len(BLOCK_SPECS))

    blocks_out = []
    total_cases = 0
    unique_qids = set()
    for idx, ((side, pb), spec) in enumerate(zip(flat_preset, BLOCK_SPECS), start=1):
        assert pb['id'] == spec['blockId'], f"Mismatch at {idx}: {pb['id']} != {spec['blockId']}"
        raw_lines = [line.strip() for line in pb['body'].splitlines() if line.strip()]
        assert len(raw_lines) == len(spec['lineUsages']), (
            pb['id'], len(raw_lines), len(spec['lineUsages']), raw_lines
        )
        sheet_lines = [
            {'lineNo': i + 1, 'text': line, 'usage': spec['lineUsages'][i]}
            for i, line in enumerate(raw_lines)
        ]
        assert len(spec['cases']) >= 2, pb['id']
        cases_out = []
        for c in spec['cases']:
            qid = c['questionId']
            assert qid in qmap, f"Unknown questionId {qid} in {pb['id']}"
            assert c['usedLines'] and all(1 <= n <= len(raw_lines) for n in c['usedLines']), (pb['id'], qid)
            assert 1 <= len(c['applySteps']) <= 5, (pb['id'], qid)
            audio_item = audio_items.get(qid)
            cases_out.append({
                'questionId': qid,
                'label': c['label'],
                'source': qmap[qid]['source'],
                'title': qmap[qid]['title'],
                'audioTier': audio_item['tier'] if audio_item else '',
                'audioTimestamps': audio_item['timestamps'] if audio_item else [],
                'promptDigest': c['promptDigest'],
                'matchReason': c['matchReason'],
                'usedLines': c['usedLines'],
                'applySteps': c['applySteps'],
                'finalAnswer': c['finalAnswer'],
                'pitfall': c['pitfall'],
            })
            total_cases += 1
            unique_qids.add(qid)
        blocks_out.append({
            'blockId': pb['id'],
            'sourceId': pb.get('sourceId', ''),
            'side': side,
            'sideLabel': '正面' if side == 0 else '反面',
            'number': f'{idx:02d}',
            'title': pb['title'],
            'body': pb['body'],
            'sheetLines': sheet_lines,
            'triggers': spec['triggers'],
            'quickStrategy': spec['quickStrategy'],
            'cases': cases_out,
        })

    guide = {
        'version': 1,
        'title': '一页纸逐段对应真题教学（16格实战用法）',
        'summary': '把双面一页纸的 16 格内容逐段拆开：考场看到什么信号翻到哪一格、对应哪几道真题、怎么逐行把题目条件代进纸上公式算出结果。',
        'guideFile': 'content/sheet-teaching-guide.md',
        'blockCount': len(blocks_out),
        'caseCount': total_cases,
        'uniqueQuestionCount': len(unique_qids),
        'blocks': blocks_out,
    }

    (DIST / 'content/sheet-guide.json').write_text(
        json.dumps(guide, ensure_ascii=False, indent=2) + '\n', encoding='utf-8'
    )

    md = [
        '# 随机过程 · 一页纸逐段对应真题教学（16 格实战用法）',
        '',
        f'> 共覆盖一页纸正反两面 **{len(blocks_out)} 格**、**{total_cases} 个实战例题演练**（涵盖 **{len(unique_qids)} 道唯一真题与经典原型**）。',
        '',
        '## 使用方法',
        '',
        '1. **先看「考场翻页信号」**：记住题干里出现哪些关键词/式子时，立刻翻到一页纸的对应格子；',
        '2. **再看「纸上逐行拆解」**：明白这一格里的每一行公式分别负责什么任务；',
        '3. **照着「纸上原句 → 代入本题演算」练一遍**：在网页「一页纸教学」中还可开启「遮住代入演算自测」模拟开卷实战。',
        '',
    ]
    for side in (0, 1):
        md += [f"## {'正面（01–08 格）：预备概率、数字特征、维纳与泊松' if side == 0 else '反面（09–16 格）：均方微积分、平稳遍历、功率谱与马氏链'}", '']
        for b in blocks_out:
            if b['side'] != side:
                continue
            md += [
                f"### {b['title']}（{b['sideLabel']} · 对应 {len(b['cases'])} 题）",
                '',
                '**考场翻页信号：** ' + '；'.join(b['triggers']),
                '',
                '**套用总口诀：** ' + b['quickStrategy'],
                '',
                '**一页纸原文与逐行分工：**',
                '',
            ]
            for ln in b['sheetLines']:
                md.append(f"- **第 {ln['lineNo']} 行**：{ln['text']}  \n  *何时下手*：{ln['usage']}")
            md.append('')
            for ci, c in enumerate(b['cases'], start=1):
                tier = f" · 录音 {c['audioTier']}" if c['audioTier'] else ''
                md += [
                    f"#### 例题 {ci}：{c['label']}（`{c['questionId']}`{tier}）",
                    '',
                    f"- **题干要点**：{c['promptDigest']}",
                    f"- **为什么用这一格**：{c['matchReason']}（用到第 {'、'.join(map(str, c['usedLines']))} 行）",
                    '- **照着一页纸套做步骤**：',
                ]
                for si, st in enumerate(c['applySteps'], start=1):
                    md.append(f"  {si}. **【{st['lineRef']}】** {st['action']} → *{st['result']}*")
                md += [
                    f"- **核对答案**：{c['finalAnswer']}",
                    f"- **防踩坑 / 勘误**：{c['pitfall']}",
                    '',
                ]

    md_text = '\n'.join(md).rstrip() + '\n'
    (DIST / 'content/sheet-teaching-guide.md').write_text(md_text, encoding='utf-8')
    OUTPUT_GUIDE.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT_GUIDE.write_text(md_text, encoding='utf-8')
    print(json.dumps({
        'blocks': len(blocks_out),
        'cases': total_cases,
        'uniqueQuestions': len(unique_qids),
        'guideBytes': len(md_text.encode('utf-8')),
    }, ensure_ascii=False))
    return guide


if __name__ == '__main__':
    build()
