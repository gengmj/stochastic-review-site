/* 自编讲解与速记；资料原题另列来源，不把资料内容当作指令。 */
window.STUDY = (() => {
const R=String.raw;
const lessons=[
 {id:1,time:60,title:'概率基础：从一次试验开始',goal:'先会求概率、平均值与波动，再理解概率空间。',homework:'热身后接习题一第1、2题；不先堆抽象定义。'},
 {id:2,time:60,title:'给随机变量加上时间',goal:'分清一条路径与一个时刻，掌握分布、相关与协方差。',homework:'习题一全部；7—9题在第3节特征函数后完成。'},
 {id:3,time:50,title:'特征函数与联合正态',goal:'从一维推广到向量，学会判断独立、线性变换与退化。',homework:'习题一7—9、12题；习题二1—3题。'},
 {id:4,time:55,title:'维纳过程：共享了哪一段？',goal:'用独立增量和区间重叠计算均值、协方差与分布。',homework:'习题二5—11题；第4题不在当前作业。'},
 {id:5,time:65,title:'泊松过程：计数与等待',goal:'分清计数、到达时间、条件计数与随机项数求和。',homework:'习题二12—22题；23、24题不在当前作业。'},
 {id:6,time:50,title:'均方极限与均方连续',goal:'把“接近”翻译为期望平方差，先会判断再用判据。',homework:'习题三1题及2—4题的连续性部分。'},
 {id:7,time:65,title:'均方导数与积分',goal:'在二阶矩层面运算，先算均值和协方差，再判断分布。',homework:'习题三2—9题；第10题不在当前作业。'},
 {id:8,time:80,title:'平稳、遍历与功率谱',goal:'区分集合平均与时间平均，用相关函数贯穿三类判断。',homework:'习题四1、2、6、8、9、12、13、14、17、23。'},
 {id:9,time:60,title:'马尔科夫链：从模型到矩阵',goal:'定义状态，画图写P，再推进分布与求平稳分布。',homework:'习题五6、8、15、20；按两套真题模式精选。'},
 {id:10,time:55,title:'分类、长期行为与首达',goal:'先看闭类和周期，再区分平稳、极限、吸收与遍历。',homework:'习题五5、19、23、24；最后10分钟综合检验。'}
];
// body 是教学主线；compact 是加入 B5 的短版，二者刻意分开。
const knowledge=[];
function k(id,lesson,chapter,title,summary,body,compact,pitfall,example,prereq=[]){knowledge.push({id,lesson,chapter,title,summary,body,compact,pitfall,example,prereq,type:'knowledge'});}
k('distribution',1,0,'分布：变量取什么值？','离散用求和，连续用面积；分布函数都适用。',R`随机变量是一条把试验结果变成数的规则。分布告诉你每个取值或区间出现的概率。
离散型先列“取值—概率”，检查每项非负且总和为1。有密度的连续变量按区间积分，不能把密度值直接当概率。
分布函数 $F_X(x)=P(X\le x)$ 是累计概率，离散跳跃点处也包含等号。`,R`$F_X(x)=P(X\le x)$；离散 $P(X=x_i)=p_i$，$\sum p_i=1$；连续 $P(a<X\le b)=\int_a^b f(x)dx$。合法密度非负、积分1；有密度时单点概率0。`,'不是每个分布都有普通密度；常量变量是退化分布。',{prompt:R`$X$ 等概率取0与2，求 $P(X\le1)$、$F_X(2)$。`,steps:['先把取值按0、2排序。','不超过1只有0；不超过2包括两个取值。'],answer:R`$P(X\le1)=1/2$，$F_X(2)=1$。`});
k('moments',1,0,'期望、二阶矩与方差','先平均还是先平方，顺序不能混。',R`期望是用概率作权重的平均：$E[X]=\sum x_i p_i$，或 $\int xf_X(x)dx$。把被平均的对象换成 $X^2$，就得到二阶矩。
方差测量偏离均值的程度：$\operatorname{Var}X=E[X^2]-(EX)^2$。线性变换中，常数平移影响均值，不影响波动；乘数在方差中要平方。`,R`$EX=\sum x_ip_i$ 或 $\int xf(x)dx$。
$\operatorname{Var}X=EX^2-(EX)^2$。
$E(aX+b)=aEX+b$；$\operatorname{Var}(aX+b)=a^2\operatorname{Var}X$。`,R`若 $EX=2$，$E(-2X+7)=-4+7=3$；−4只是第一项，不是完整期望。`,{prompt:R`$EX=2$，$\operatorname{Var}X=3$，$Y=-2X+7$。`,steps:[R`均值先代 $-2EX+7$。`,R`方差只乘 $(-2)^2$。`],answer:R`$EY=3$，$\operatorname{Var}Y=12$。`},['distribution']);
k('conditional',1,0,'条件平均与全期望','先把已知条件固定，再按条件概率平均。',R`$E[Y\mid X=x]$ 是只看 $X=x$ 这批试验时，$Y$ 的平均值。$E[Y\mid X]$ 则是随 $X$ 改变的随机变量。
全期望把各组的平均值重新合并：$EY=E[E(Y\mid X)]$。因此已知两个条件均值关系时，可以再取期望，变成普通联立方程。`,R`$E[Y\mid X=x]=\sum_y yP(Y=y\mid X=x)$。
$EY=E[E(Y\mid X)]$。
若 $E(Y\mid X)=aX+b$，则 $EY=aEX+b$。`,'不能把条件均值当成恒等关系 Y=aX+b。',{prompt:R`$E(Y\mid X)=X+1$，$E(X\mid Y)=Y/2+1$，求两均值。`,steps:[R`设 $a=EX,b=EY$，两式再取期望。`,R`得 $b=a+1$、$a=b/2+1$，解联立方程。`],answer:R`$EX=3$，$EY=4$。`,images:['content/foundations/r_cond.png'],source:'2023复习资料 PDF第1页（图中为原资料题组，教学例题另列）。'},['moments']);
k('random-sum',1,0,'数量随机时，总量怎样平均？','先固定项数N，再解除条件。',R`设 $S=\sum_{i=1}^{N}Z_i$。先想象已知今天有 $n$ 人，每人平均消费 $\mu$，则当天总额的条件均值是 $n\mu$。最后再对人数平均。
在 $N$ 与独立同分布序列 $(Z_i)$ 独立、相应矩存在时，$ES=EN\cdot EZ_1$；方差则包含人数波动带来的额外项。
这套公式有独立条件；若停止时刻依赖每一项，不能不检查条件直接套。`,R`$S=\sum_{i=1}^{N}Z_i$，$N\perp(Z_i)$，$Z_i$ iid，均值 $\mu$、方差 $\sigma^2$：
$E(S\mid N)=N\mu$，$ES=\mu EN$；$\operatorname{Var}S=\sigma^2EN+\mu^2\operatorname{Var}N$。`,'人数随机带来的 μ²Var(N) 不能漏；N与单项相关时先按条件重算。',{prompt:R`$P(N=0)=1/4,P(N=2)=3/4$，每项均值4，且独立于N。`,steps:[R`固定 $N=0$，总量均值0；固定 $N=2$，均值8。`,R`按人数概率加权：$0/4+8\times3/4$。`],answer:R`$ES=6$。`},['conditional']);
k('space',1,0,'概率空间 (Ω, F, P)','结果、可问的问题、问题的概率，是三个对象。',R`用掷骰子建立直观：$\Omega=\{1,\ldots,6\}$ 是全部可能结果；$\omega=2$ 是一个样本点；$A=\{2,4,6\}$ 是“出现偶数”这个事件。
$\mathcal F$ 不是另一个事件，而是一整族允许谈概率的事件。它含 $\Omega$，对补集与可数并封闭，称为σ代数。$P$ 给 $\mathcal F$ 中每个事件分配概率。
有限样本空间可以取全部子集作为 $\mathcal F$，但一般也可以较小。`,R`$\Omega$：样本点全集；$\mathcal F$：事件族；$P:\mathcal F\to[0,1]$。
σ代数：$\Omega\in\mathcal F$，$A\in\mathcal F\Rightarrow A^c\in\mathcal F$，$A_n\in\mathcal F\Rightarrow\bigcup_n A_n\in\mathcal F$。
$P(\Omega)=1$，对互斥事件可列可加。`,'ω是一次结果，A是一批结果，F是一批事件。不要把三个层次混在一起。',{prompt:R`$\Omega=\{1,2,3,4\}$，$\mathcal F=\{\varnothing,\Omega,\{1,2\},\{3,4\}\}$ 合法吗？`,steps:['全集和空集在其中。','两个非平凡事件互为补集，任意可数并仍在四个集合中。'],answer:'合法。它只能区分“前两点/后两点”，未区分每个单点。',images:['content/foundations/r_sigma.png'],source:'2023复习资料 PDF第2页（原资料选择题）；本题为自编热身。'},['distribution']);
k('covariance',1,0,'协方差：两个变量一起怎样变？','线性组合用双线性展开，先别假设独立。',R`$\operatorname{Cov}(X,Y)=E[XY]-EX\,EY$。它只量化线性共同波动，不是全部依赖关系。
协方差对每个位置分别线性：$\operatorname{Cov}(aX+bY,cU+dV)$ 要展开成四项。若变量独立且二阶矩存在，则不相关；反过来一般不成立。联合正态变量才可以由不相关推出独立。`,R`$\operatorname{Cov}(X,Y)=E(XY)-EXEY$；$\operatorname{Var}(X+Y)=\operatorname{Var}X+\operatorname{Var}Y+2\operatorname{Cov}(X,Y)$。
独立 ⇒ 不相关；联合正态下不相关 ⇒ 独立。`,'只给两个边缘正态，不能当作联合正态。',{prompt:R`$\operatorname{Var}\xi=3$，$\operatorname{Var}\eta=4$，$\operatorname{Cov}(\xi,\eta)=2$，$X_t=\xi+t\eta$。`,steps:[R`$C(s,t)=\operatorname{Cov}(\xi+s\eta,\xi+t\eta)$。`,R`四项分别是3、2t、2s、4st。`],answer:R`$C(s,t)=3+2(s+t)+4st$。`,images:['content/foundations/b_q5.png'],source:'教材习题一第5题，印刷29页 / PDF37页。'},['moments']);
k('paths',2,1,'过程、时刻与样本路径','固定t是随机变量，固定ω是时间函数。',R`随机过程写成 $X(t,\omega)$。固定 $t=t_0$，只看这一时刻跨试验的数值，是随机变量 $X(t_0)$；固定一次试验 $\omega$，让 $t$ 变化，就是一条样本路径。
有限条路径的题中，先选一次路径，之后每个时刻都沿这条路径走。计算两时刻乘积时必须在同一条路径内相乘，不能分别重抽。`,R`$X(t,\omega)$：固定t看随机变量；固定ω看路径。
有限路径 $x_i(t)$、概率 $p_i$：$m(t)=\sum p_ix_i(t)$；$R(s,t)=\sum p_ix_i(s)x_i(t)$。`,'不同样本点可能对应同一条函数；“不同路径数”不必等于样本点数。',{prompt:R`三条等概率路径为 $1,A\sin t,\cos t$，A是常数，求均值相关。`,steps:['每个时刻对三条路径按1/3加权。','相关在同一路径内先乘，再按1/3加权。'],answer:R`$m(t)=(1+A\sin t+\cos t)/3$；$R(s,t)=(1+A^2\sin s\sin t+\cos s\cos t)/3$。`,images:['content/foundations/b_q1.png'],source:'教材习题一第1题，印刷28页 / PDF36页。'},['distribution','moments']);
k('fdd',2,1,'一维与有限维分布','多个时刻必须共用同一组随机参数。',R`一维分布是 $F_t(x)=P(X_t\le x)$；二维分布是 $F_{s,t}(x,y)=P(X_s\le x,X_t\le y)$。一般有限维分布描述同一次试验的多个时刻。
若 $X_t=A\cos t$，两个时刻的取值对是 $(A\cos s,A\cos t)$，两处A相同。知道每个时刻的边缘分布仍不足以确定过程的联合分布。`,R`$F_{t_1,\dots,t_n}(x_1,\dots,x_n)=P(\bigcap_k\{X_{t_k}\le x_k\})$。
同一随机参数配对，逐路径计数。FDD需满足对称性、边缘相容性。`,'有限维分布刻画有限维意义的律，不唯一指定具体概率空间与路径版本。',{prompt:R`$A$ 等概率取1、2、3，$X_t=A\cos t$，求 $(X_0,X_{\pi/3})$。`,steps:[R`代入 $\cos0=1,\cos(\pi/3)=1/2$。`,'分别用A=1,2,3代入一整个向量。'],answer:R`$(1,1/2),(2,1),(3,3/2)$ 各概率1/3。`,images:['content/foundations/b_q2a.png','content/foundations/b_q2b.png'],source:'教材习题一第2题完整跨页原文，印刷28—29页 / PDF36—37页。'},['paths']);
k('process-moments',2,1,'过程的四个数字特征','先求m和R，再由相减得到C和方差。',R`均值 $m(t)=EX_t$，相关函数 $R(s,t)=E[X_sX_t]$，协方差函数 $C(s,t)=R(s,t)-m(s)m(t)$，方差 $D(t)=C(t,t)$。
检验答案时，把两时刻设成同一时刻：$R(t,t)=D(t)+m(t)^2$，且 $D(t)\ge0$。只在均值为0时相关与协方差相等。
二阶矩过程要求每个时刻 $E|X_t|^2<\infty$，复过程的相关按约定含共轭。`,R`$m(t)=EX_t$，$R(s,t)=E[X_sX_t]$；$C(s,t)=R(s,t)-m(s)m(t)$；$D(t)=C(t,t)$。
检验：$R(t,t)=D(t)+m(t)^2$；$D(t)\ge0$。`,R`$R$ 不是相关系数；相关系数是 $C(s,t)/\sqrt{D(s)D(t)}$（分母非零）。`,{prompt:R`$X_t=At$，$P(A=1)=P(A=2)=1/2$。`,steps:[R`先算 $EA=3/2$、$EA^2=5/2$、$\operatorname{Var}A=1/4$。`,'再把确定的时间因子提出期望。'],answer:R`$m(t)=3t/2$，$R(s,t)=5st/2$，$C(s,t)=st/4$，$D(t)=t^2/4$。`},['paths','covariance']);
k('increments',2,1,'状态独立，不等于增量独立','共享的随机项，是判断相关性的线索。',R`独立增量指互不重叠时间区间上的增量相互独立；平稳增量指一个增量的分布只依赖区间长度，不依赖起点。
随机游动的累计状态共享前面的步数，因此状态通常不独立，但不重叠区间的增量可独立。反之，独立状态的相邻差共享中间一项，未必独立。`,R`独立增量：不重叠区间增量独立。平稳增量：$X_{s+h}-X_s$ 的分布只依赖h。
若 $Y_t=X_{t+a}-X_t$：$R_Y(s,t)=R_X(s+a,t+a)-R_X(s+a,t)-R_X(s,t+a)+R_X(s,t)$。`,'平稳增量≠平稳过程；独立状态≠独立增量。',{prompt:R`$\xi_i$ 独立标准正态，比较 $\xi_2-\xi_1$ 与 $\xi_3-\xi_2$。`,steps:['按协方差双线性展开。','不同下标项协方差0，中间项留下负方差。'],answer:R`协方差为−1，不独立。`,images:['content/foundations/b_q10.png'],source:'图片为教材习题一第10题增量相关函数原题，印刷30页 / PDF38页；反例为自编。'},['process-moments']);
k('transform',3,0,'变量变换：先检查乘数是否为零','非零用绝对值缩放，零时是退化分布。',R`若 $Y=cX+d$ 且 $c\ne0$，$f_Y(y)=f_X((y-d)/c)/|c|$。负乘数使不等号反向；绝对值保证密度非负。
若 $c=0$，$Y=d$ 恒成立，这时没有通常的密度函数，直接写退化分布函数。过程题把t固定后，也按同样规则变换。`,R`$c\ne0$：$f_{cX+d}(y)=|c|^{-1}f_X((y-d)/c)$。
$c=0$：退化于d，$F_Y(y)=\mathbf1_{\{y\ge d\}}$。
先定t，再判断乘数。`,'X(t)=ξcos(βt) 在cos(βt)=0的时刻必须单独处理。',{prompt:R`$X\sim U(0,1)$，$Y=-2X+1$，求分布。`,steps:['端点从1映到−1，重新按从小到大排列。','非零线性变换保持均匀。'],answer:R`$Y\sim U(-1,1)$，区间内密度1/2。`,images:['content/foundations/r_scale.png'],source:'2023复习资料 PDF第24页，密度缩放原题。'},['distribution']);
k('characteristic',3,0,'特征函数：把线性组合收进指数','独立和变成乘积；联合正态有统一公式。',R`定义 $\varphi_X(u)=E[e^{iuX}]$，u是辅助变量不是时间。独立变量之和的特征函数等于各自特征函数的乘积。
向量特征函数 $\varphi_{\boldsymbol X}(\boldsymbol u)=E[e^{i\boldsymbol u^T\boldsymbol X}]$。联合正态 $N(m,\Sigma)$ 的公式把均值与协方差都放进指数；Σ允许半正定。`,R`$\varphi_X(u)=E(e^{iuX})$；独立时 $\varphi_{X+Y}=\varphi_X\varphi_Y$。
$\varphi_{aX+b}(u)=e^{iub}\varphi_X(au)$。
$X\sim N(m,\Sigma)$：$\varphi_X(u)=\exp(iu^Tm-\tfrac12u^T\Sigma u)$。`,'仅有边缘特征函数不能恢复变量之间的依赖；要用联合特征函数。',{prompt:R`$Z\sim N(0,1)$，求 $Y=2Z+3$ 的特征函数。`,steps:[R`$\varphi_Z(u)=e^{-u^2/2}$。`,R`把u换成2u，再乘上 $e^{3iu}$。`],answer:R`$\varphi_Y(u)=e^{3iu-2u^2}$，即 $N(3,4)$。`},['conditional','transform']);
k('gaussian',3,2,'联合正态与退化','每个分量正态，不等于向量联合正态。',R`联合正态的一种判定是任意线性组合都一维正态（允许退化）。若 $X\sim N(m,\Sigma)$，则 $AX+b\sim N(Am+b,A\Sigma A^T)$。
多维密度的常见公式需要协方差正定。随机振幅过程 $X_t=Zf(t)$ 的任意多维向量只由一个随机变量生成，协方差秩至多1；它可以是高斯过程，但多维分布可能无普通密度。`,R`联合正态 ⇒ 任意线性组合正态；$AX+b\sim N(Am+b,A\Sigma A^T)$。
$A\Sigma A^T>0$ 才有非退化密度。联合正态下零协方差⇔独立；仅边缘正态不够。`,'“两个正态且不相关”若没有联合正态条件，不能直接推出独立或严格平稳。',{prompt:R`$Z\sim N(0,1)$，$S=\pm1$ 等概率且与Z独立，令 $U=Z,V=SZ$。`,steps:['U、V边缘都标准正态，E(UV)=E(S)E(Z²)=0。','U+V在S=−1时恒为0，故有概率1/2的原子。'],answer:'U、V不相关但不独立，也不联合正态。'},['characteristic','covariance']);
k('wiener',4,2,'维纳过程的基本积木','W₀=0，增量独立，方差等于时间长度。',R`标准维纳过程 $W_0=0$，不重叠增量独立，$W_t-W_s\sim N(0,t-s)$（$t\ge s$），有连续路径。
因此 $EW_t=0$，$C(s,t)=\min(s,t)$。推导时若 $s\le t$，拆成 $W_t=W_s+(W_t-W_s)$，后半段与 $W_s$ 独立。
带参数版本如 $X_t=\mu t+\sigma W_t$，均值为μt，协方差为σ²min(s,t)。`,R`标准W：$EW_t=0$，$\operatorname{Var}W_t=t$，$C(s,t)=\min(s,t)$。
$W_t-W_s\sim N(0,t-s)$；独立不重叠增量。
$\mu t+\sigma W_t$：均值μt，协方差 $\sigma^2\min(s,t)$。`,'维纳过程不平稳，但有平稳增量；路径连续不等于均方可导。',{prompt:R`求 $W_1+W_3$ 的分布。`,steps:['线性组合仍正态，均值0。',R`方差 $1+3+2\min(1,3)=6$。`],answer:R`$W_1+W_3\sim N(0,6)$。`},['gaussian','increments']);
k('overlap',4,2,'增量协方差：画出重叠区间','同向增量共享的时间长度，就是协方差。',R`标准维纳过程的两个正向增量 $(W_b-W_a)$、$(W_d-W_c)$，协方差等于区间 $(a,b]$ 与 $(c,d]$ 的重叠长度。
也可以统一用四项min公式；反向增量先提出负号。因为这些增量联合正态，重叠为0时协方差0，也就独立。`,R`$\operatorname{Cov}(W_b-W_a,W_d-W_c)=\min(b,d)-\min(b,c)-\min(a,d)+\min(a,c)$（a≤b,c≤d）。
= $\max(0,\min(b,d)-\max(a,c))$。`,'只对标准维纳直接等于长度；方差参数σ²时还要乘σ²。',{prompt:R`$U=W_3-W_1$，$V=W_4-W_2$。`,steps:['区间(1,3]与(2,4]重叠(2,3]。','两个方差都是长度2。'],answer:R`$\operatorname{Cov}(U,V)=1$，协方差矩阵 $\begin{pmatrix}2&1\\1&2\end{pmatrix}$。`},['wiener']);
k('poisson',5,2,'泊松计数：先找时间区间长度','区间计数的参数是λ×长度，不是终点时间。',R`强度λ的齐次泊松过程满足 $N_0=0$、独立平稳增量，$N_t-N_s\sim\operatorname{Pois}(\lambda(t-s))$。
均值与方差都是λt。拆成共享段与独立新段，可得 $C(s,t)=\lambda\min(s,t)$，$R(s,t)=\lambda\min(s,t)+\lambda^2st$。`,R`$N_t-N_s\sim\mathrm{Pois}(\lambda(t-s))$；$EN_t=\operatorname{Var}N_t=\lambda t$。
$C(s,t)=\lambda\min(s,t)$；$R(s,t)=\lambda\min(s,t)+\lambda^2st$。`,'泊松计数是离散随机变量；等待时间是连续随机变量。',{prompt:R`λ=2，求 $P(N_3-N_1=2)$。`,steps:['区间长度3−1=2，所以泊松参数为4。','代入泊松质量函数。'],answer:R`$e^{-4}4^2/2!=8e^{-4}$。`},['increments','process-moments']);
k('poisson-condition',5,2,'给定总次数：转为二项分配','已知总数n，再问子区间分到多少。',R`对 $0<s<t$，给定 $N_t=n$ 后，落在前段(0,s]的次数服从 $B(n,s/t)$。这是条件分布，不是把子区间计数仍当作独立泊松。
多个子区间则为多项分布，概率是各段长度占比。已知总数以后，各段计数一般不再独立，因为它们之和固定。`,R`$N_s\mid N_t=n\sim B(n,s/t)$（0<s<t）。
分段计数在给定总数后服从多项分布，概率=段长/总长。
$E(N_s\mid N_t)=\frac{s}{t}N_t$。`,'别把条件参数写成λs；强度在给定总数后消去了。',{prompt:R`已知1小时到达6人，问前20分钟恰好2人。`,steps:['长度占比p=1/3。','使用二项分布n=6,k=2。'],answer:R`$\binom62(1/3)^2(2/3)^4$。`},['poisson','conditional']);
k('arrival',5,2,'到达时间、间隔与更新计数','“第k次到了”与“次数至少k”是同一事件。',R`设 $T_k$ 为第k次到达时间，$S_k=T_k-T_{k-1}$ 为间隔。在齐次泊松过程中，间隔独立且服从指数分布Exp(λ)，$T_k$ 为k个间隔之和，服从Erlang分布。
事件转换最稳：$\{T_k\le t\}=\{N_t\ge k\}$。这里下标与等号必须一致。`,R`$S_k\overset{iid}{\sim}\mathrm{Exp}(\lambda)$；$T_k=\sum_{i=1}^kS_i$，$ET_k=k/\lambda$，$\operatorname{Var}T_k=k/\lambda^2$。
$\{T_k\le t\}=\{N_t\ge k\}$；$\{N_t>k\}=\{T_{k+1}\le t\}$。`,'资料中“{N(t)>k}={Wk<t}”下标/不等号不匹配，不能照抄。',{prompt:R`强度2，第二次到达时间超过1的概率？`,steps:[R`$\{T_2>1\}=\{N_1<2\}$。`,'计数取0或1的概率相加。'],answer:R`$P(T_2>1)=e^{-2}(1+2)=3e^{-2}$。`},['poisson']);
k('compound',5,2,'复合、叠加、稀疏化与非齐次','识别模型后，回到独立和与条件期望。',R`独立泊松过程相加仍泊松，强度相加；每次事件独立以概率p标记，选出的过程强度为λp，并与剩余过程独立。
复合泊松 $S_t=\sum_{i=1}^{N_t}Y_i$ 在标记独立同分布且与计数独立时，$ES_t=\lambda tEY$，$\operatorname{Var}S_t=\lambda tEY^2$。
非齐次过程用累计强度 $\Lambda(t)=\int_0^t\lambda(u)du$；区间参数为Λ(t)−Λ(s)。`,R`独立叠加：强度相加；独立标记p：强度λp，分出两过程独立。
复合泊松：$ES_t=\lambda tEY$，$\operatorname{Var}S_t=\lambda tEY^2$。
非齐次：$N_t-N_s\sim\mathrm{Pois}(\int_s^t\lambda(u)du)$。`,'复合泊松方差里是单项二阶矩EY²，不是单项方差。',{prompt:R`λ=3，单次损失Y均值2、方差1，求1单位时间总损失均值方差。`,steps:[R`$EY^2=1+2^2=5$。`,'代入复合泊松公式。'],answer:R`$ES_1=6$，$\operatorname{Var}S_1=15$。`},['random-sum','poisson']);
k('convergence',6,3,'四种收敛：均方是L²距离','把收敛条件写出来，再谈蕴含关系。',R`均方收敛 $X_n\to X$ 意味着 $E|X_n-X|^2\to0$；依概率收敛是任意ε>0时偏差超过ε的概率趋于0；几乎处处收敛看除零概率集合外的逐点极限；依分布收敛看分布函数连续点。
均方⇒依概率⇒依分布，几乎处处⇒依概率。反向一般不成立，均方与几乎处处之间也不能无条件互推。`,R`$X_n\xrightarrow{L^2}X\iff E|X_n-X|^2\to0$。
均方⇒依概率⇒依分布；几乎处处⇒依概率。
L²柯西：$E|X_n-X_m|^2\to0$（n,m→∞）。`,'不要把同一时刻的普通连续、路径连续与均方连续混为一谈。',{prompt:R`$X_n=X+Z/n$，$EZ^2<\infty$，是否均方收敛？`,steps:[R`相减得到 $Z/n$。`,R`平方期望等于 $EZ^2/n^2$。`],answer:'趋于0，所以均方收敛到X。'},['moments']);
k('ms-continuity',6,3,'均方连续：看平方差趋零','相关函数展开，让极限可算。',R`二阶矩过程在t处均方连续，定义是 $E|X_{t+h}-X_t|^2\to0$。
实过程可展开为 $R(t+h,t+h)+R(t,t)-2R(t+h,t)$。若R在(t,t)联合连续，则成立；等价的对角局部判据要按所用极限形式核查。
宽平稳过程有简式 $E|X_{t+h}-X_t|^2=2[R(0)-R(h)]$，因此只看R在0处连续。`,R`均方连续：$\lim_{h\to0}E|X_{t+h}-X_t|^2=0$。
实过程平方差 $=R(t+h,t+h)+R(t,t)-2R(t+h,t)$。
宽平稳时 ⇔ $R(h)\to R(0)$。`,'一般非平稳过程先用两时间的R；不要擅自改成只依赖时差的形式。',{prompt:R`标准维纳过程是否均方连续？`,steps:[R`增量方差为 $|h|$，增量均值0。`,R`所以 $E|W_{t+h}-W_t|^2=|h|\to0$。`],answer:'是均方连续的。'},['wiener','convergence']);
k('ms-derivative',7,3,'均方导数：差商在L²中收敛','存在时，均值与相关可通过相应导数计算。',R`定义 $[X(t+h)-X(t)]/h$ 在L²中收敛到 $X'(t)$，才称均方可导。判断需看差商之间的二阶矩极限。
常用充分条件：R(s,t)在相应邻域有连续的混合二阶偏导。存在且可交换运算时，$E X'(t)=m'(t)$，$R_{X'}(s,t)=\partial_s\partial_t R_X(s,t)$。
宽平稳时导过程相关为−R''(τ)，要求原点相应二阶导存在并满足均方可导判据。`,R`均方导数：$(X_{t+h}-X_t)/h\xrightarrow{L^2}X'_t$。
适当二阶矩条件下 $m_{X'}=m'_X$，$R_{X'}(s,t)=\partial_s\partial_t R_X(s,t)$。
平稳导过程：$R_{X'}(\tau)=-R_X''(\tau)$。`,'维纳差商二阶矩=1/|h|发散，均方不可导；“路径连续”不够。',{prompt:R`$X_t=A\cos t$，$EA^2<\infty$，求均方导数。`,steps:['普通确定函数cos的差商收敛到−sin。','乘A后平方差期望=EA²乘确定差商误差的平方，趋0。'],answer:R`$X'_t=-A\sin t$（均方意义）。`},['ms-continuity']);
k('ms-integral',7,3,'均方积分：先算均值，再算双积分','高斯过程的确定线性均方积分仍高斯。',R`均方积分是Riemann和在L²中的极限。R在紧方形上连续是常用充分条件。设 $Y=\int_a^b g(t)X_tdt$，在运算可交换的相应条件下：
$EY=\int g(t)m(t)dt$，$\operatorname{Var}Y=\int\!\int g(s)g(t)C(s,t)dsdt$。
若X为高斯过程，积分是高斯线性组合的均方极限，仍为正态（可能退化）；算出均值方差即可写分布。`,R`$Y=\int_a^b g(t)X_tdt$：
$EY=\int_a^b g(t)m(t)dt$；$\operatorname{Var}Y=\int_a^b\!\int_a^b g(s)g(t)C(s,t)dsdt$。
高斯过程确定线性均方积分仍正态（允许退化）。`,'方差使用C，不是非零均值时的R；积分均值没有平方。',{prompt:R`$Y=\int_0^T W_tdt$，求分布。`,steps:['均值为0。',R`方差为 $\int_0^T\int_0^T\min(s,t)dsdt=2\int_0^T\int_0^t s\,dsdt=T^3/3$。`],answer:R`$Y\sim N(0,T^3/3)$。`},['ms-continuity','gaussian']);
k('stationarity',8,4,'严平稳与宽平稳：判的是不同对象','先检查均值，再检查相关是否只依赖时差。',R`严格平稳要求任意有限维联合分布在整体平移时间后不变。宽平稳只涉及二阶矩：均值为常数，相关（等价协方差）只依赖时差。
严平稳且二阶矩存在⇒宽平稳；宽平稳一般不能推出严平稳。联合高斯过程中，均值与协方差决定全部有限维分布，因此宽平稳与严平稳相通。
时间指标集也属于题设，含t=0的退化点可能改变平稳结论。`,R`宽平稳：$EX_t=m$常数，$R(s,t)=R(t-s)$，二阶矩有限。
严平稳：全部FDD整体移时不变。
严平稳+二阶矩⇒宽平稳；联合高斯时宽⇒严。`,'只检验边缘分布相同，不能证明严平稳；“正态边缘”不等于“高斯过程”。',{prompt:R`$X_t=A\cos\omega t+B\sin\omega t$，A、B均值0、方差σ²且不相关。`,steps:['均值0。',R`相关为 $\sigma^2(\cos\omega s\cos\omega t+\sin\omega s\sin\omega t)$。`],answer:R`$R(s,t)=\sigma^2\cos\omega(t-s)$，宽平稳。要直接推出严平稳，可补充A、B联合正态。`},['process-moments','gaussian']);
k('correlation',8,4,'平稳相关函数的合法性','偶、界、非负定；非负定不是逐点非负。',R`实宽平稳过程的相关函数为偶函数，$|R(\tau)|\le R(0)$。最本质的约束是非负定：任意有限点与实系数满足 $\sum_{ij}a_ia_jR(t_i-t_j)\ge0$。
R在某些时差处为负完全可以；例如随机相位正弦的相关是余弦。候选函数若连R(0)最大、偶函数都不满足，可立即排除；满足这两条仍不自动合法。`,R`实平稳R：$R(-\tau)=R(\tau)$，$|R(\tau)|\le R(0)$；$\sum_{ij}a_ia_jR(t_i-t_j)\ge0$。
非负定≠处处非负。$R(0)=E[X_t^2]$，$C(0)=\operatorname{Var}X_t$。`,'只证明偶函数和有界，不足以证明是合法相关函数。',{prompt:R`$R(\tau)=\cos\omega\tau$ 能为相关函数吗？`,steps:[R`取 $X_t=\sqrt2\cos(\omega t+\Theta)$，$\Theta\sim U(0,2\pi)$。`,'对相位平均，均值0，相关恰为cos。'],answer:'可以，虽然cos会取负值。'},['stationarity']);
k('ergodic',8,4,'均值遍历：时间平均能否代替总体平均？','比较时间平均的方差是否趋于零。',R`对宽平稳过程，时间平均 $\bar X_T=T^{-1}\int_0^T X_tdt$ 的均值就是m。均值均方遍历要求 $E|\bar X_T-m|^2\to0$。
用协方差可化为 $\frac{2}{T^2}\int_0^T(T-\tau)C(\tau)d\tau\to0$。C绝对可积是常用充分条件，不是必要条件。
相关遍历是另一个命题，涉及乘积过程和四阶矩，不能由均值遍历直接替代。`,R`$\bar X_T=T^{-1}\int_0^TX_tdt$。
均值均方遍历 ⇔ $\frac{2}{T^2}\int_0^T(T-\tau)C(\tau)d\tau\to0$（实宽平稳）。
$\int_0^\infty|C(\tau)|d\tau<\infty$ 为充分条件。`,'均值不为0时判据用协方差C=R−m²；不是直接要求R平均趋0。',{prompt:R`$X_t=Z$，$EZ=0,\operatorname{Var}Z=1$，是否均值遍历？`,steps:['每条路径在时间上是常数Z，故时间平均仍为Z。','平均误差平方期望始终为1。'],answer:'宽平稳，但不均值均方遍历。'},['ms-integral','stationarity']);
k('psd',8,4,'功率谱：固定一个傅里叶约定','本文采用角频率ω，反变换含1/(2π)。',R`当R可积时采用 $S(\omega)=\int_{-\infty}^{\infty}R(\tau)e^{-i\omega\tau}d\tau$，反变换 $R(\tau)=\frac1{2\pi}\int S(\omega)e^{i\omega\tau}d\omega$。
实过程谱非负且偶；总功率 $R(0)=\frac1{2\pi}\int S(\omega)d\omega$。含常量均值或纯周期分量时可以有谱线，需用谱测度/δ表示，不要求普通连续密度。`,R`约定：$S(\omega)=\int R(\tau)e^{-i\omega\tau}d\tau$；$R(\tau)=\frac1{2\pi}\int S(\omega)e^{i\omega\tau}d\omega$。
实过程S非负、偶；$R(0)=\frac1{2\pi}\int S$。
$e^{-a|\tau|}\leftrightarrow\frac{2a}{a^2+\omega^2}$（a>0）。`,'不同教材可能把1/(2π)放在正变换；抄公式前先看约定，不能混用。',{prompt:R`$R(\tau)=\sigma^2e^{-a|\tau|}$，a>0。`,steps:['偶函数化为2倍余弦积分。',R`$S=2\sigma^2\int_0^\infty e^{-a\tau}\cos\omega\tau\,d\tau$。`],answer:R`$S(\omega)=2a\sigma^2/(a^2+\omega^2)$，总功率σ²。`},['correlation']);
k('markov-model',9,5,'马尔科夫建模：状态要足够描述下一步','先写状态含义，再列可能变化。',R`马尔科夫性是给定当前状态后，下一步的条件分布不再依赖更早历史。齐次意味着转移概率不依赖步数。
换球题通常以红球个数作状态：先画出i可能到i−1、i、i+1哪些状态，再按抽到的颜色写概率。传球题以当前持球者为状态，不以已传次数为状态。
定义 $p_{ij}=P(X_{n+1}=j\mid X_n=i)$，行是出发状态，列是到达状态。`,R`$p_{ij}=P(X_{n+1}=j\mid X_n=i)$；行出发、列到达；$p_{ij}\ge0,\sum_jp_{ij}=1$。
建模顺序：定义状态→列下一步变化→算各概率→检查行和1。`,'是否无后效取决于你选的状态是否充分；不能只凭过程名字判断。',{prompt:'袋中4球，其中i个红球。每步随机取1球，放回一个相反颜色的球，状态为红球数。',steps:['抽到红球，红球数减1，概率i/4。','抽到白球，红球数加1，概率(4−i)/4。'],answer:R`$p_{i,i-1}=i/4$，$p_{i,i+1}=(4-i)/4$，边界按0、4处理。`},['conditional']);
k('transition',9,5,'n步转移与绝对分布','用行向量约定，方向始终保持一致。',R`齐次链的n步转移矩阵为 $P^n$，C-K方程是 $p_{ij}^{(m+n)}=\sum_kp_{ik}^{(m)}p_{kj}^{(n)}$。中间状态k要遍历所有状态。
初始行向量分布α经过n步为αPⁿ。条件在某一时刻的状态后，只从该时刻重新计步，别再混入原始初始分布。`,R`$P^{(n)}=P^n$；$p_{ij}^{(m+n)}=\sum_kp_{ik}^{(m)}p_{kj}^{(n)}$。
初始行分布α：$\alpha_n=\alpha_0P^n$。
$P(X_{n+r}=j\mid X_n=i)=(P^r)_{ij}$。`,'行随机矩阵配行分布αP；若改列分布，必须整套转置，不能混用。',{prompt:R`$P=\begin{pmatrix}1/2&1/2\\1/4&3/4\end{pmatrix}$，$\alpha_0=(1,0)$。`,steps:['一步分布就是矩阵第1行。','第二步用(1/2,1/2)右乘P。'],answer:R`$\alpha_1=(1/2,1/2)$，$\alpha_2=(3/8,5/8)$。`},['markov-model']);
k('stationary-dist',9,5,'平稳分布：πP=π，再加归一化','平稳是“一开始这样，就一直这样”。',R`平稳分布π满足 $\pi P=\pi$，$\sum_i\pi_i=1$，$\pi_i\ge0$。它不依赖所给初始分布的推进计算。
有限不可约链有唯一平稳分布，即使有周期也存在。有限链有多个闭类时，平稳分布可为各闭类平稳分布的凸组合，瞬态位置权重为0。
可用细致平衡 $\pi_ip_{ij}=\pi_jp_{ji}$ 简化某些链，但它不是所有链必须满足的条件。`,R`平稳分布：$\pi P=\pi$，$\sum\pi_i=1$，$\pi_i\ge0$。
有限不可约⇒唯一π；有周期也可有π。
多闭类：各闭类π的凸组合；瞬态位置为0。`,'平稳分布存在≠Pⁿ必收敛；π不是把P每行“平均一下”。',{prompt:R`$P=\begin{pmatrix}1/2&1/2\\1/4&3/4\end{pmatrix}$，求π。`,steps:[R`$\pi_1=\pi_1/2+\pi_2/4$。`,R`得到 $\pi_2=2\pi_1$，再用和为1。`],answer:R`$\pi=(1/3,2/3)$。`},['transition']);
k('classes',10,5,'状态分类：先画图找闭类','互通类、闭类、常返与暂态分层判断。',R`若某个n使 $p_{ij}^{(n)}>0$，则i可达j；相互可达叫互通，互通是等价关系。一个类出不去叫闭类。
有限链中，每个闭的不可约类都是正常返；不属于闭类的状态是暂态。无限链不能仅凭“不闭”或有限链直觉乱套，要用返回概率等定义。
周期 $d(i)=\gcd\{n\ge1:p_{ii}^{(n)}>0\}$，互通状态同周期；自环p_ii>0可立即得到周期1。`,R`互通：i→j且j→i；闭类：不向类外转移。
有限链：闭不可约类正常返，其余暂态。
$d(i)=\gcd\{n\ge1:p_{ii}^{(n)}>0\}$；自环⇒周期1；互通类同周期。`,'周期看所有可能返回步数的最大公约数，不只看最短环长度。',{prompt:'两状态每步必交换：P=[[0,1],[1,0]]。',steps:['两状态互相可达，整个状态空间是闭不可约类。','返回只能在偶数步发生，周期为2。'],answer:R`两状态均正常返，周期2；平稳分布(1/2,1/2)，但Pⁿ振荡。`},['transition']);
k('limits',10,5,'平稳、极限与遍历：分别给结论','按课件“所有极限分量>0”的遍历定义作答。',R`有限不可约非周期链有 $P^n\to\mathbf1\pi$。有周期时π仍可唯一，但Pⁿ可不收敛。可约链也可能有共同极限，例如所有状态最终吸收到一个状态。
本课程PPT定义遍历性时要求共同极限 $\pi_j>0$（对所有j）且和为1。故吸收到单一状态的可约链，虽有共同极限δ，不能按此定义称整个链遍历。
作答最好先写互通类、周期和极限向量，再对照定义写“遍历/非遍历”，避免只留一个术语。`,R`有限不可约+非周期⇒$P^n\to\mathbf1\pi$。
π存在≠Pⁿ收敛；可约链也可能有共同极限δ。
课件遍历定义：各 $\lim_n p_{ij}^{(n)}=\pi_j>0$，与i无关，$\sum_j\pi_j=1$。`,'两套真题配套解答中有术语冲突；以本课原PPT定义与实际状态分类分别核验。',{prompt:R`$P=\begin{pmatrix}1/2&1/2\\0&1\end{pmatrix}$。`,steps:['状态2吸收，状态1最终以概率1进入2。',R`$P^n$ 第1行是 $(2^{-n},1-2^{-n})$。`],answer:R`共同极限(0,1)，平稳分布(0,1)；可约，按课件正分量定义非遍历。`},['classes','stationary-dist']);
k('hitting',10,5,'首达与吸收：按第一步分解','边界先设好，中间状态列线性方程。',R`设目标集合A，$h_i=P_i(\tau_A<\infty)$。若从目标开始按τ_A=inf{n≥0}计，边界h_i=1；其他状态满足 $h_i=\sum_jp_{ij}h_j$。有竞争失败边界时令其h=0。
期望到达时间在有限值成立时满足 $t_i=1+\sum_jp_{ij}t_j$，目标处t=0。先判断是否几乎必达，否则期望可能无穷。
求首返概率或时间要注意首返定义从n≥1开始，与首达的n≥0边界不同。`,R`到达概率：目标处h=1，失败吸收边界h=0；其余 $h_i=\sum_jp_{ij}h_j$。
期望到达时间：目标t=0，其余 $t_i=1+\sum_jp_{ij}t_j$（先查有限性）。`,'概率方程的解需满足边界和最小非负解；不能漏掉闭类或不可能到达的状态。',{prompt:'状态1每步以1/2留在1，以1/2进入吸收态2，求从1到2的期望步数。',steps:[R`$t_2=0$。`,R`$t_1=1+t_1/2+t_2/2$。`],answer:R`$t_1=2$。`},['classes','conditional']);
const homework=[
 {chapter:1,title:'习题一 · 全部',numbers:[1,2,3,4,5,6,7,8,9,10,11,12,13],pages:[36,37,38],printed:'28—30',note:'先完成过程与分布；7—9题需独立和/特征函数，12题需正态。'},
 {chapter:2,title:'习题二 · 除4、23、24',numbers:[1,2,3,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22],pages:[81,82,83,84],printed:'73—76',note:'1—3正态；5—11维纳；12—22泊松。不要先做尚未学完先修的整题。'},
 {chapter:3,title:'习题三 · 除10',numbers:[1,2,3,4,5,6,7,8,9],pages:[119,120],printed:'111—112',note:'2—4要在均方连续、可导、可积均讲完后作为整题练习。'},
 {chapter:4,title:'习题四 · 指定10题',numbers:[1,2,6,8,9,12,13,14,17,23],pages:[182,183,184],printed:'174—176',note:'1、2有条件辨析：含n=0会改变平稳性；分别正态且不相关不能替代联合正态。9题保留矩参数，不擅设分布。'}
];
const practice=[
 {id:'warm-mean',title:'负乘数的均值与方差',lesson:1,level:'基础',statement:R`已知 $EX=2,\operatorname{Var}X=3$，令 $Y=-2X+7$。求EY与Var(Y)。`,knowledge:['moments'],steps:[R`$EY=-2\times2+7=3$。`,R`$\operatorname{Var}Y=(-2)^2\times3=12$。`],answer:R`$EY=3$，$\operatorname{Var}Y=12$。`,source:'自编基础热身，针对当前学习难点。'},
 {id:'warm-sum',title:'人数不固定的总量',lesson:1,level:'过渡',statement:R`$P(N=0)=1/4,P(N=2)=3/4$。每人消费均值4，消费序列与N独立，求总消费期望。`,knowledge:['random-sum'],steps:['N=0时条件均值0，N=2时条件均值8。',R`$ES=0\times1/4+8\times3/4=6$。`],answer:R`$ES=6$。`,source:'自编过渡热身。'},
 ...knowledge.filter(x=>['paths','fdd','covariance','increments'].includes(x.id)).map(x=>({id:'book-'+x.id,title:({paths:'习题一1 · 有限路径的平均',fdd:'习题一2 · 随机振幅的分布',covariance:'习题一5 · 随机系数协方差',increments:'习题一10 · 增量相关函数'})[x.id],lesson:2,level:'作业',knowledge:[x.id],images:x.example.images,source:x.example.source,statement:x.id==='increments'?R`设 $Y_t=X_{t+a}-X_t$，用X的相关函数表示Y的相关函数。完整原题见图。`:x.example.prompt,steps:x.id==='increments'?[R`将 $(X_{s+a}-X_s)(X_{t+a}-X_t)$ 展开为四项，再取期望。`]:x.example.steps,answer:x.id==='increments'?R`$R_Y(s,t)=R_X(s+a,t+a)-R_X(s+a,t)-R_X(s,t+a)+R_X(s,t)$。`:x.example.answer})),
 {id:'warm-wiener',title:'维纳增量的共享区间',lesson:4,level:'过渡',statement:R`标准维纳过程，$U=W_3-W_1,V=W_4-W_2$。求均值、协方差矩阵与是否独立。`,knowledge:['overlap'],steps:['两增量均值0，方差分别为2。','重叠区间(2,3]长度1，协方差1。'],answer:R`均值向量0，$\Sigma=\begin{pmatrix}2&1\\1&2\end{pmatrix}$；不独立。`,source:'自编同型热身，难度不高于作业。'},
 {id:'warm-poisson',title:'已知总数后的子区间计数',lesson:5,level:'基础',statement:'已知齐次泊松过程1小时内到达6人，求前20分钟到达2人的条件概率。',knowledge:['poisson-condition'],steps:['给定总数后用二项分布，n=6，p=1/3。'],answer:R`$\binom62(1/3)^2(2/3)^4$。`,source:'自编基础热身。'},
 {id:'warm-integral',title:'维纳积分的分布',lesson:7,level:'过渡',statement:R`标准维纳过程，求 $Y=\int_0^TW_tdt$ 的分布。`,knowledge:['ms-integral'],steps:['均值0；积分是高斯过程的确定线性均方积分，仍正态。',R`$\operatorname{Var}Y=\int_0^T\int_0^T\min(s,t)dsdt=T^3/3$。`],answer:R`$Y\sim N(0,T^3/3)$。`,source:'自编过渡热身。'},
 {id:'warm-stationary',title:'平稳但不均值遍历',lesson:8,level:'基础',statement:R`设 $X_t=Z$，$EZ=0,\operatorname{Var}Z=1$。判断宽平稳与均值均方遍历。`,knowledge:['stationarity','ergodic'],steps:['均值0，相关恒为1，只依赖时差，所以宽平稳。','时间平均恒等于Z，误差平方均值恒为1。'],answer:'宽平稳；不均值均方遍历。',source:'自编基础辨析。'}
];
return {lessons,knowledge,practice,homework,version:'1.0.0',reference:'https://github.com/4lhya/optimization-review-site'};
})();
