"""2020–2025考点题型驱动的最基本一页纸；保持双面编辑器v1格式。"""
from pathlib import Path
import json

root = Path(__file__).parent
exams = json.loads((root/'dist/content/exams.json').read_text(encoding='utf-8-sig'))
pages = [[], []]
sources = []


def block(side, key, title, body, patterns):
    aliases = {'expectation': 'moments', 'normal': 'moments', 'wiener': 'stationary', 'ms': 'meansquare'}
    patterns = list(dict.fromkeys(aliases.get(p, p) for p in patterns))
    refs = [p for p in exams['patterns'] if p['id'] in patterns]
    pages[side].append(dict(id='core-'+key, title=title, body=body.strip(), size=0, sourceId='preset-'+key))
    sources.append(dict(id='core-'+key, side=side+1, title=title,
                        references=list(dict.fromkeys(r for p in refs for r in p.get('exactReferences', '').split('；') if r)),
                        patternIds=patterns))


block(0, 'expect', '01 预备基础：σ代数／条件期望', r'''
σ代数含Ω，对补集、可数并封闭（故含∅、封闭于可数交）。
$EY=E[E(Y\mid X)]$；条件均值两式→取期望→联立求均值。
$\mathrm{Var}X=EX^2-(EX)^2$；N与iid项独立时，随机和$ES=EN\,EY_1$。''', ['expectation'])
block(0, 'normal', '02 特征函数／正态向量与密度', r'''
$\varphi_X(u)=Ee^{iuX}$；$\varphi_{aX+b}(u)=e^{iub}\varphi_X(au)$。
独立iid之差：$\varphi_{X-Y}=|\varphi_X|^2$。联合正态才可用$AX+b\sim N(Am+b,A\Sigma A^T)$。
边缘正态≠联合正态；协方差可奇异，此时无普通高维密度。
独立标准正态A、B：$A+Bt\sim N(0,1+t^2)$；密度指数$-x^2/[2(1+t^2)]$。''', ['normal'])
block(0, 'moments', '03 数字特征／分布变换', r'''
$m(t)=EX_t$，$R(s,t)=E(X_sX_t)$，$C=R-m_sm_t$，$D(t)=C(t,t)$。
$Af(t)+Bg(t)$：均值线性；协方差双线性展开，保留交叉项。独立⇒C=0，R未必0。
$C=\mathrm{Var}A f_sf_t+\mathrm{Var}B g_sg_t$
$+\mathrm{Cov}(A,B)(f_sg_t+g_sf_t)$。
$Y_t=te^X$（t>0）：$F_Y(y)=F_X(\ln(y/t))$（y>t且X>0）；密度乘$1/y$。二维先写联合事件；缩放为0时退化。''', ['moments', 'normal'])
block(0, 'wiener', '04 维纳：正态增量／共享区间', r'''
$EW_t=0$，$C(s,t)=\sigma^2\min(s,t)$；$W_t-W_s\sim N(0,\sigma^2(t-s))$（t≥s）。
不重叠增量独立；线性组合仍正态，方差勿漏两倍交叉项。
$\mathrm{Cov}(W_b-W_a,W_d-W_c)$为两正向区间重叠长度乘σ²。
$U_t=e^{-t/2}W(e^t)$：$R_U(\tau)=\sigma^2e^{-|\tau|/2}$，平稳OU，均方不可导。''', ['wiener'])
block(0, 'window', '05 维纳移时／滑窗：选填辨析', r'''
$W_t$、$W_{t+b}-W_b$方差σ²t，均不平稳；后者仍为维纳过程。
$V_t=W_{t+a}-W_t$（a>0）严平稳：$R_V(\tau)=\sigma^2(a-|\tau|)_+$。
相关在0有尖点⇒均方不可导；增量平稳不等于过程平稳。''', ['wiener', 'stationary'])
block(0, 'poisson', '06 泊松：计数／独立增量', r'''
$N_t-N_s\sim\mathrm{Pois}(q)$，$q=\lambda(t-s)$；$P(k)=e^{-q}q^k/k!$。
$EN_t=\mathrm{Var}N_t=\lambda t$；$C(s,t)=\lambda\min(s,t)$，$R=C+\lambda^2st$。
状态不独立！多时刻先拆不重叠增量，再用独立性相乘。''', ['poisson'])
block(0, 'arrivals', '07 到达／等待／条件二项模板', r'''
间隔$S_i\overset{iid}{\sim}\mathrm{Exp}(\lambda)$；$T_k=\sum_{i=1}^kS_i$，$ET_k=k/\lambda$。
$\{T_k\le t\}=\{N_t\ge k\}$；$N_s\mid N_t=n\sim B(n,s/t)$（0<s<t）。到达时刻不独立。
灯泡／故障三步：寿命均值取倒数λ→起点与事件译成计数→独立增量或条件二项。已知总数后分段不独立。''', ['poisson'])
block(0, 'mixture', '08 分流／混合／随机电报', r'''
独立叠加强度相加；独立p标记分流，两支独立，强度λp、λ(1−p)。
独立$T\sim\mathrm{Exp}(\lambda_1)$，$K\mid T=t\sim\mathrm{Pois}(\lambda_2t)$：
$P(K=k)=\lambda_1\lambda_2^k/(\lambda_1+\lambda_2)^{k+1}$，k≥0。
独立G、N，EG=0、EG²=1：$Y_t=G(-1)^{N_t}$，由$Ez^{N_t}=e^{\lambda t(z-1)}$得$R_Y=e^{-2\lambda|t-s|}$。''', ['poisson'])

block(1, 'ms', '09 均方收敛／连续判据', r'''
$X_n\to X\ (L^2)\iff E|X_n-X|^2\to0$；均方⇒依概率⇒依分布。
小概率$p_n$取n、其余取1：$E|X_n-1|^2=p_n(n-1)^2$；p为n⁻³或n⁻⁴时极限为1。
均方连续⇔R在对角点(t,t)连续；宽平稳时⇔R在0连续。维纳／泊松均方连续但不可导。''', ['ms'])
block(1, 'calculus', '10 均方导数／积分公式', r'''
$m_{X'}=m'_X$；$R_{X'}=\partial_s\partial_tR_X$；平稳时$R_{X'}(\tau)=-R''_X(\tau)$。
$Y=\int_a^b g(t)X_tdt$：$EY=\int_a^b gm\,dt$，
$\mathrm{Var}Y=\int_a^b\!\int_a^b g(s)g(t)C(s,t)\,dsdt$。
R在紧方形连续⇒均方可积。高斯的确定线性均方运算仍高斯；均值遍历用下一项降重公式。''', ['ms'])
block(1, 'stationary', '11 宽／严平稳与均值遍历', r'''
宽：二阶矩有限、m常数、R只依赖时差；严：所有有限维分布移时不变。
严＋二阶矩⇒宽；高斯过程宽⇒严。
$\bar X_T=T^{-1}\int_0^T X_tdt$；均值均方遍历⇔$\mathrm{Var}\bar X_T\to0$，实宽平稳时
$\mathrm{Var}\bar X_T=\frac2{T^2}\int_0^T(T-u)C(u)du$。
对称区间[−T,T]把区间长度换2T。均值遍历不推出相关遍历。''', ['stationary'])
block(1, 'trig', '12 随机三角／调幅：大题模板', r'''
$X_t=A\sin t+B\cos t$，EA=EB=EAB=0，EA²=EB²=v：$R=v\cos\tau$，$X'_t=A\cos t-B\sin t$；均方连／导／积、均值遍历。
$Z_t=A\cos(\omega t+\Theta)+B$，三者独立，Θ均匀，ω≠0：$m=EB$，$R=\frac{EA^2}{2}\cos\omega\tau+EB^2$。
时间均值B；时间相关$\frac{A^2}2\cos\omega\tau+B^2$。随机直流使均值不遍历；随机A²一般使相关不遍历（均方判定需四阶矩）。ω=0另议。''', ['stationary'])
block(1, 'spectrum', '13 功率谱／维纳–辛钦', r'''
$S_X(\omega)=\int_{-\infty}^{\infty}R_X(\tau)e^{-i\omega\tau}d\tau$；逆变换带$1/(2\pi)$。
$R=\sigma^2e^{-\alpha|\tau|}\ \longleftrightarrow\ S=\frac{2\alpha\sigma^2}{\alpha^2+\omega^2}$（α>0）。
线性系统：$S_Y=|H(i\omega)|^2S_X$。常数／余弦相关有离散谱线，不能硬套普通可积函数。''', ['stationary'])
block(1, 'markov', '14 马氏建模／多步与分布推进', r'''
行出发列到达，$p_{ij}\ge0$，$\sum_jp_{ij}=1$；$P^{(n)}=P^n$，$\alpha_n=\alpha_0P^n$。
指定中间状态分段乘；未指定用矩阵幂。$P(X_0=i,X_m=j,X_n=k)$
$=\alpha_i(P^m)_{ij}(P^{n-m})_{jk}$（0<m<n）。
传球列可传对象；换球列红数±1及不变；天气按当前状态列下一天。先定义状态，末查行和。''', ['markov-model'])
block(1, 'classification', '15 马氏压轴：图→类→周期→π', r'''
画正概率边→互通／闭类，$E=N\cup C_1\cup\cdots$；有限闭不可约类全正常返，其余暂态。
$d(i)=\gcd\{n\ge1:(P^n)_{ii}>0\}$；自环⇒d=1。
解$\pi P=\pi,\sum\pi_j=1$；单闭类唯一π，多闭类为各类π的凸组合（2023计算6）。闭类非周期才保证各初态极限。
吸收链各行$P^n\to\delta_4$，但π有0；按课件定义5.2.6要求所有πⱼ>0，全链非遍历。''', ['markov-class'])
block(1, 'traps', '16 高频正误：六条一票否决', r'''
①严平稳未必有二阶矩（随机Cauchy常量）。
②宽平稳未必严平稳。③边缘正态未必高斯过程。
④维纳增量平稳，过程本身不平稳。
⑤π存在未必$P^n$收敛（两态必互换，周期2）。
⑥白噪声若仅指不相关，不能保证马氏性。''', ['normal', 'wiener', 'stationary', 'markov-class'])

state = dict(version=1, pages=pages, settings=dict(font=10, columns=2, margin=6), mastered=[], updated=None)
(root/'dist/content/exam-core-b5.json').write_text(json.dumps(state, ensure_ascii=False, indent=2), encoding='utf-8')
(root/'dist/content/exam-core-b5.js').write_text('window.B5_PRESET='+json.dumps(state, ensure_ascii=False)+';\n', encoding='utf-8')
(root/'preset-sources.json').write_text(json.dumps(dict(title='2020–2025 最基本的一页纸', sources=sources,
    decisions=['正文10pt、双栏；B5边距6mm，A4边距8mm', '按年份去重；2020–2021仅摘题，未见不等于未考',
               '谱为基础补全，不虚报逐年出现', '保留原卷勘误及课件遍历定义', '载入可撤销且保留掌握标记']), ensure_ascii=False, indent=2), encoding='utf-8')

summary = ['# 随机过程：2020–2025考点题型与最基本一页纸', '', '## 来源与计频口径', '',
           '依据去重后的5组、104道真题（2020–2021课件摘题＋2022–2025四卷），以及79道精选习题。15份上传PDF按MD5去掉7份相同副本；答案版不另计频。2020与2025相同吸收链保留跨年引用，不重复建题。', '',
           '矩阵中的数字为该年可见题目引用数，同一题可涉及多个考点；不是试卷分值或未来概率。2020–2021仅有摘题，0表示未见，不表示未考。', '',
           '| 考点／题型 | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 | 可见年份数 |',
           '|---|---:|---:|---:|---:|---:|---:|---:|']
for p in exams['patterns']:
    counts = [len({(r['year'], r['type'], r['questionNumber']) for r in p.get('references', []) if r['year'] == y}) for y in range(2020, 2026)]
    summary.append('| '+p['title']+' | '+' | '.join(map(str, counts))+' | '+str(sum(n > 0 for n in counts))+' / 6 |')
summary += ['', '### 精确原题与解题路线', '']
for p in exams['patterns']:
    summary += ['- **'+p['title']+'**：'+p.get('exactReferences', ''), '  - '+p['route']+'。'+p['action'].split(' 对照题号：')[0]]
summary += ['', '## 最基本的一页纸', '', '同一份16模块正文：B5双面176×250mm、10pt、双栏、6mm边距；A4双面210×297mm、10pt、双栏、8mm边距。每份PDF恰好两页，100%实际大小、关闭页眉页脚、双面长边翻转。编辑器保留B5规格。', '']
for i, blocks in enumerate(pages):
    summary += ['### '+('正面：预备概率、数字特征、维纳、泊松' if i == 0 else '反面：均方微积分、平稳遍历与谱、马氏链'), '']
    for b in blocks:
        summary += ['#### '+b['title'], '', b['body'], '']
summary += ['## 勘误速查', '']
for c in exams['corrections']:
    summary += ['- **'+c['title']+'**：'+c['detail']]
summary += ['', '## 交付文件', '', '- `pdf/随机过程_最基本一页纸_双面B5.pdf`', '- `pdf/随机过程_最基本一页纸_双面A4.pdf`', '- 网站：`dist/content/exam-core-b5.pdf`、`exam-core-a4.pdf`、`exam-core-b5.json`', '']
(root.parent/'output/随机过程_考点题型与最基本一页纸.md').write_text('\n'.join(summary), encoding='utf-8')
print(json.dumps(dict(blocks=[len(p) for p in pages], raw_body_characters=[sum(len(b['body']) for b in p) for p in pages]), ensure_ascii=False))
