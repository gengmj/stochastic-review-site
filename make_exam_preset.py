"""两套真题+讲解音频的可编辑B5预排版；不覆盖用户本机方案。"""
from pathlib import Path
import json

root=Path(__file__).parent
pages=[[],[]]
sources=[]
def block(side,key,title,body,refs):
    pages[side].append(dict(id='core-'+key,title=title,body=body.strip().replace('$。','$'),size=0,sourceId='preset-'+key))
    sources.append(dict(id='core-'+key,side=side+1,title=title,references=refs))

block(0,'expect','期望方差／全期望：先条件化',r'''
$E(aX+b)=aEX+b$；$\mathrm{Var}(aX+b)=a^2\mathrm{Var}X$。
$\mathrm{Var}X=E[X^2]-(EX)^2$。
$EY=E[E(Y\mid X)]$；条件均值两式再取期望→联立求均值。
随机和 $S=\sum_{i=1}^NY_i$：N与iid项独立时，$ES=EN\,EY_1$。
24选1联立：$EY=-EX+2,EX=EY+4$，解得$EX=3,EY=-1$。''',['2024选择1','2025选择1','音频00:00-01:55']),
block(0,'moments','数字特征：均值→相关→协方差',r'''
$m(t)=EX_t$，$R(s,t)=E(X_sX_t)$。
$C(s,t)=R(s,t)-m(s)m(t)$，$D(t)=C(t,t)$。
$X_t=Af(t)+Bg(t)$：先把确定函数提出E；C按双线性展开，交叉项不能擅删。
核查：$R(t,t)=D(t)+m(t)^2$。
独立⇒$C_{XY}=0$，但$R_{XY}=m_Xm_Y$未必为0。''',['两套数字特征题','2024选择5','音频07:13-08:32']),
block(0,'normal','特征函数与正态：先查联合条件',r'''
$\varphi_X(u)=E(e^{iuX})$；$\varphi_{aX+b}(u)=e^{iub}\varphi_X(au)$。
独立同分布X、Y：$\varphi_{X-Y}(u)=|\varphi_X(u)|^2$。
联合正态向量：$AX+b\sim N(Am+b,A\Sigma A^T)$。
非退化密度需协方差正定；边缘正态不等于联合正态。
$Z\sim N(\mu,v)$：$f(z)=\dfrac{e^{-(z-\mu)^2/(2v)}}{\sqrt{2\pi v}}$。
25填2：独立标准正态ξ、η，$X_t=\xi+t\eta\sim N(0,1+t^2)$。''',['2025填空1、2','2024填空2']),
block(0,'wiener','Wiener：正态＋共享区间',r'''
标准W：$EW_t=0$，$C(s,t)=\min(s,t)$。
$W_t-W_s\sim N(0,t-s)$（t≥s）；不重叠增量独立。
线性组合→先算均值、方差，再写正态分布；方差含两倍交叉协方差。
$\mathrm{Cov}(W_b-W_a,W_d-W_c)$等于两正向区间重叠长度；方差参数σ²时再乘σ²。
24填1：$(W_2,W_3)$协方差为$\begin{pmatrix}2&2\\2&3\end{pmatrix}$。''',['2024选择4、填空1、2','音频06:25-07:09、18:54-19:49']),
block(0,'poisson','Poisson：状态不独立，增量独立',r'''
$N_t-N_s\sim\mathrm{Pois}(\lambda(t-s))$；概率$e^{-q}q^k/k!$，$q=\lambda(t-s)$。
$EN_t=\mathrm{Var}N_t=\lambda t$。
$C(s,t)=\lambda\min(s,t)$；$R=C+\lambda^2st$。
多时刻事件先改写成不重叠区间增量再相乘。
独立叠加强度相加；缺少独立条件不能直接套用。''',['2024选择3、计算3','2025选择5','音频05:31-06:23']),
block(0,'arrivals','等待／条件计数：先翻译事件',r'''
间隔$S_i\overset{iid}{\sim}\mathrm{Exp}(\lambda)$；到达时刻$T_k=\sum_{i=1}^kS_i$。
$\{T_k\le t\}=\{N_t\ge k\}$；$ET_k=k/\lambda$。
$N_s\mid N_t=n\sim B(n,s/t)$（0<s<t）。已知总数后，分段计数不再独立。
25填3（λ=3）：$\{T_1>1,T_2\le2\}$→$\{N_1=0,N_2-N_1\ge2\}$，概率$e^{-3}-4e^{-6}$。''',['2025选择2、8、填空3','音频33:16-35:31']),
block(0,'bulb','灯泡题三步法（24计算3）',r'''
寿命均值0.5小时→λ=2/小时；5点设t=0，N数已坏只数。
①6点坏1只且9点坏3只：$P(N_1=1)P(N_4-N_1=2)=36e^{-8}$。
②第一只6-7点坏：$P(1<T_1\le2)=e^{-2}-e^{-4}$。
③已知7点坏4只，第二只6-7点坏：$P(N_1\le1\mid N_2=4)=5/16$。
先固定总次数，再用条件二项分布。''',['2024计算3','音频28:51-35:31']),
block(0,'mixture','随机时间计数：条件化再积分',r'''
两个独立Poisson过程，强度λ₁、λ₂；第一个的相邻间隔$T\sim\mathrm{Exp}(\lambda_1)$。
第二个在该间隔内的次数K：$K\mid T=t\sim\mathrm{Pois}(\lambda_2t)$。
$P(K=k)=\dfrac{\lambda_1\lambda_2^k}{(\lambda_1+\lambda_2)^{k+1}}$，k≥0。
步骤：写条件Poisson概率→乘T密度→积分；这里几何分布从0计数。''',['2024选择2','音频01:58-05:30']),
block(0,'telegraph','随机电报：用泊松母函数（25大3）',r'''
独立$G\sim N(0,1)$、Poisson计数N；$Y_t=G(-1)^{N_t}$。
$E[z^{N_t}]=e^{\lambda t(z-1)}$；取z=−1，$E(-1)^{N_t}=e^{-2\lambda t}$。
$m_Y=0$，$R_Y(s,t)=e^{-2\lambda|t-s|}$，$Y_t\sim N(0,1)$。
$Z_T=\int_0^TY_sds$：$\mathrm{Var}Z_T=\dfrac{T}{\lambda}-\dfrac{1-e^{-2\lambda T}}{2\lambda^2}$。
步骤：拆独立增量→求相关→对相关作双积分；不要仅凭边缘正态称Y为高斯过程。''',['2025计算3'])

block(1,'ms','均方：平方误差／相关函数判据',r'''
$X_n\xrightarrow{L^2}X\iff E|X_n-X|^2\to0$；均方⇒依概率⇒依分布。
小概率取n、其余取1：直接算$E|X_n-1|^2=p_n(n-1)^2$，两卷极限均为1。
均方连续：$R(t+h,t+h)+R(t,t)-2R(t+h,t)\to0$。
宽平稳时，均方连续⇔R在0连续。
Wiener、Poisson均方连续，但均方不可导。''',['两套均方选择与填空','音频08:37-13:17、20:01-20:46']),
block(1,'calculus','均方导数／积分：先算矩再定分布',r'''
可导：差商有L²极限；R的连续混合二阶偏导为充分条件。
$m_{X'}=m'_X$；$R_{X'}=\partial_s\partial_tR_X$；平稳时$R_{X'}(\tau)=-R''(\tau)$。
$Y=\int_a^bg(t)X_tdt$：$EY=\int_a^bg(t)m(t)dt$，
$\mathrm{Var}Y=\int_a^b\!\int_a^b g(s)g(t)C(s,t)dsdt$。
R在紧方形上连续⇒均方可积。高斯过程的确定线性均方运算仍高斯。''',['2024计算4、填空4、6','2025填空6、计算3','音频08:37-13:17']),
block(1,'stationary','平稳／遍历：三种平均分清',r'''
宽平稳：二阶矩有限、m常数、R只依赖时差。严平稳：全部有限维分布移时不变。
严平稳＋二阶矩⇒宽平稳；联合高斯时宽⇒严。
$\bar X_T=T^{-1}\int_0^TX_tdt$；均值均方遍历⇔$\mathrm{Var}\bar X_T\to0$。
实宽平稳：$\mathrm{Var}\bar X_T=\dfrac2{T^2}\int_0^T(T-u)C(u)du$。
用C=R−m²；均值遍历不等于相关遍历。''',['两套平稳/遍历题','音频22:24-22:47、35:45-37:22']),
block(1,'trig','随机三角过程：两套大题模板',r'''
24大4：$X_t=A\sin t+B\cos t$；EA=EB=EAB=0，$EA^2=EB^2=v$。
$R=v\cos(t-s)$；$X'_t=A\cos t-B\sin t$。均方连续、可导、有限区间可积；均值遍历。
25大4：$X_t=A\cos(t+\Theta)+B$，相互独立，$\Theta\sim U(0,2\pi)$。
$EA^2=2,EB=0,EB^2=1/2$：$m=0,R(\tau)=\cos\tau+1/2$。
时间均值=B；时间相关$=(A^2/2)\cos\tau+B^2$。均值不遍历：随机直流B留了下来。''',['2024计算4','2025计算4','音频22:24-22:47']),
block(1,'window-spectrum','滑动窗口：平稳增量≠平稳过程',r'''
$X_t=W_{t+a}-W_t$（a>0）：$m=0,R(\tau)=(a-|\tau|)_+$，严平稳但均方不可导。
$W_{t+b}-W_b$是Wiener、不平稳（方差t）。''',['两套Wiener移时填空','2024选择8','音频13:23-14:45']),
block(1,'markov','马氏链：建模与多时刻概率',r'''
行出发、列到达：$p_{ij}\ge0,\sum_jp_{ij}=1$；齐次指P不随步数变化。
$P^{(n)}=P^n$，$\alpha_n=\alpha_0P^n$（行分布）。
给定最近状态，删更早历史；中间状态未指定→矩阵幂，已指定→分段相乘。
$P(X_0=i,X_m=j,X_n=k)$
$=\alpha_i(P^m)_{ij}(P^{n-m})_{jk}$。
三人等概率传球，三步返初态：$2(1/2)^3=1/4$；比较X₃和X₁只有两步。''',['两套马氏计算','2025填空7','音频26:30-28:50']),
block(1,'classification','分类→平稳→极限：按顺序作答',r'''
画正概率边→互通类→闭类；有限闭不可约类全正常返，其余暂态。
$d(i)=\gcd\{n\ge1:(P^n)_{ii}>0\}$；自环⇒周期1；互通类同周期。
常返⇔$\sum_{n\ge1}(P^n)_{ii}=\infty$。常返i可达j⇒j也可达i。
解$\pi P=\pi,\sum\pi_j=1$；有限不可约＋非周期⇒各行$P^n\to\pi$。
π存在不保证极限存在（如两状态每步必互换）。''',['2024选择9、10','2025选择9、计算5','音频14:49-18:53']),
block(1,'urn','换球大题（24大5／习题五15）',r'''
每盒3球，总红2白4，i=甲红数∈{0,1,2}。
$p_{i,i+1}=(3-i)(2-i)/9$，$p_{i,i-1}=i(i+1)/9$；不变概率=1−两者。
$P=\begin{pmatrix}1/3&2/3&0\\2/9&5/9&2/9\\0&2/3&1/3\end{pmatrix}$。
有限、不可约、有自环→遍历；$\pi=(1,3,1)/5$。
随机分盒初态$\alpha_i=\binom2i\binom4{3-i}/\binom63$。
$P(X_0=1,X_2=2,X_3=1)$
$=(3/5)(16/81)(2/3)=32/405$。''',['2024计算5','习题五15','音频22:54-28:50']),
block(1,'absorb','吸收链（25大5＝习题五24）',r'''
$P=\begin{pmatrix}1/3&2/3&0&0\\1/2&0&1/2&0\\0&0&3/4&1/4\\0&0&0&1\end{pmatrix}$。
互通类{1,2}、{3}、{4}；仅{4}闭。1、2、3暂态；4吸收、正常返、周期1。
分解：$N=\{1,2,3\},C_1=\{4\}$。
各初态最终吸收到4：$\pi=(0,0,0,1)$，Pⁿ各行趋π；按课件“所有πⱼ>0”定义，全链非遍历。
步骤：图→闭类/暂态→周期→π→极限，分别写结论。''',['2025计算5','习题五24','课件定义5.2.6'])

state=dict(version=1,pages=pages,settings=dict(font=10,columns=2,margin=6),mastered=[],updated=None)
out=root/'dist/content/exam-core-b5.json'
out.write_text(json.dumps(state,ensure_ascii=False,indent=2),encoding='utf-8')
(root/'dist/content/exam-core-b5.js').write_text('window.B5_PRESET='+json.dumps(state,ensure_ascii=False)+';\n',encoding='utf-8')
(root/'preset-sources.json').write_text(json.dumps(dict(title='双面B5真题与音频重点预排版',sources=sources,decisions=['10pt正文、双栏、6mm边距，优先可读性','两套仅为选题依据，不等于未来考试保证范围','不把整套原卷缩小印上纸；完整原文继续在资料库查看','现行预排版不自动覆盖本机编辑；载入前确认、可撤销']),ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(dict(blocks=[len(x) for x in pages],raw_body_characters=[sum(len(b['body']) for b in p) for p in pages]),ensure_ascii=False))
