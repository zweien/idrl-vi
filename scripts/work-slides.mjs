// One fictional pilot, with a common denominator for every comparison.
export function buildWorkDeck({slide, text, panel, rect, icon, watermark, table, foot, C}) {
  const page = (tag,title,sub,cue) => slide(title,sub,false,tag,cue)
  const dark = (tag,title,cue) => slide(title,'',true,tag,cue)
  const heading = (s,t,x,y,w,size=26,color=C.navy) =>
    text(s,t,x,y,w,48,size,color,true)
  const divider = (id,tag,title,sub,before,after,cue) => {
    const s = dark(tag,title,cue)
    watermark(s,875,175,335,210)
    text(s,id,64,172,200,144,104,C.soft,true)
    text(s,title,280,196,560,80,52,C.white,true).name='Title'
    text(s,sub,280,294,580,60,22,C.cool)
    rect(s,280,367,56,5,C.cyan)
    ;[before,after].forEach((body,i)=>{
      const x = i ? 748 : 280
      panel(s,x,422,i?468:420,134,i?C.blue:C.darkCard)
      text(s,i?'建议做法':'原有做法',x+24,442,330,26,18,i?C.white:C.cool,true)
      text(s,body,x+24,488,388,44,22,C.white)
    })
    text(s,'→',705,468,42,48,32,C.cyan,true)
  }
  const example = '以下为模拟试点，数据仅供排版和计算示范。'
  let s=dark('OPENING','科研任务协作与实验复核','今天用一次模拟试点说明，项目组怎样把任务和每次实验对应起来。最后请大家讨论扩大试点的条件。')
  watermark(s,800,211,416,252)
  text(s,'科研任务协作\n与实验复核',64,180,706,194,68,C.white,true).name='Title'
  rect(s,64,411,52,5,C.cyan)
  text(s,'综合工作汇报示例',64,451,706,50,30,C.white,true)
  text(s,'[汇报人]    /    [项目组]    /    [汇报日期]',64,531,700,44,22,C.cool)
  text(s,'模拟试点，所列数据均为合成示例',64,606,740,32,18,C.cool)

  s=page('CONTEXT','一项任务交接后，谁能复现实验？','任务状态记录在周报里，运行参数却留在个人目录中','请以最近一次交接为例，说明接手人如何找到当时的配置、数据和确认记录。')
  ;[
    ['users','项目负责人','周报说实验已完成','哪一次运行对应这条结论？','需要找到交付记录和验收人。'],
    ['flask-conical','复核人员','同名目录下有多份结果','哪一版配置生成了这张图？','需要找到数据版本和运行参数。']
  ].forEach(([id,role,claim,q,need],i)=>{
    const x=64+i*588
    panel(s,x,224,564,304,i?C.navy:C.pale)
    icon(s,id,x+28,252,i?C.cyan:C.blue,36)
    text(s,role,x+82,255,394,36,22,i?C.cool:C.blue,true)
    heading(s,claim,x+28,330,510,30,i?C.white:C.navy)
    text(s,q,x+28,404,510,40,23,i?C.white:C.ink)
    text(s,need,x+28,461,510,40,20,i?C.cool:C.muted)
  })
  heading(s,'试点目标是让接手人凭任务编号找到原始运行，并能独立复核。',64,571,1152,24)

  s=page('ARCHITECTURE','任务编号如何关联到原始运行','一个任务可以对应多次运行，验收记录应明确指向其中一次','从上到下追踪一次查询。请指出谁能改变验收状态，以及失败记录保存在什么位置。')
  ;[
    ['layout-grid','业务入口','项目组提交任务','复核人员查看验收结果'],
    ['workflow','任务关联','任务编号关联每次运行的编号','验收时选定对应的运行'],
    ['cpu','计算与校验','计算程序读取指定配置','校验程序比对输出与阈值'],
    ['database','原始记录','保存输入版本和运行参数','归档输出文件与复核意见']
  ].forEach(([id,name,a,b],i)=>{
    const y=208+i*106, active=i===1
    panel(s,64,y,1152,84,active?C.navy:C.pale)
    icon(s,id,90,y+25,active?C.cyan:C.blue)
    heading(s,name,148,y+24,240,24,active?C.white:C.navy)
    text(s,a,395,y+26,414,40,20,active?C.white:C.ink)
    text(s,b,826,y+26,370,40,20,active?C.cool:C.muted)
    if(i<3) text(s,'↓',630,y+83,36,22,16,C.blue,true)
  })
  foot(s,'每次重跑都生成新编号，保留此前的结果。')

  s=page('FOUNDATION','一次复核如何完成','示例任务 T-017 的两次运行使用了不同版本的输入数据','先看第一轮为什么退回，再解释第二轮为什么可以接受。编号和版本均为示例。')
  ;[
    ['clipboard-check','提交任务','T-017','指定数据版本 D3'],
    ['search','发现差异','R-01','实际输入为 D2'],
    ['refresh-cw','重新运行','R-02','切换到 D3 后重跑'],
    ['file-check','确认结果','验收记录','关联 R-02 和复核人']
  ].forEach(([id,label,code,body],i)=>{
    const x=64+i*294
    panel(s,x,242,270,240,i===3?C.navy:C.pale)
    icon(s,id,x+22,266,i===3?C.cyan:C.blue,34)
    text(s,label,x+72,271,185,36,20,i===3?C.cool:C.blue,true)
    heading(s,code,x+22,340,228,32,i===3?C.white:C.navy)
    text(s,body,x+22,414,228,46,19,i===3?C.cool:C.ink)
    if(i<3) text(s,'→',x+271,342,24,40,22,C.blue)
  })
  heading(s,'第一次运行仍可追溯',64,540,340)
  text(s,'复核人可以查到退回原因，也能核对第二次运行改动了什么。',410,544,806,54,22,C.muted)

  s=page('OVERVIEW','试点要回答两个问题','项目组检查交接是否顺畅，研究人员检查结果能否重现','两项检查使用同一份任务清单。请分别说明每项检查的负责人和判断依据。')
  ;[
    ['01   任务协作','负责人能否看清交接进度？',['谁接手任务','哪些材料还没交齐','谁确认了交付'],'检查每项任务的交接记录'],
    ['02   实验复核','接手人能否重现实验？',['输入数据是否一致','运行配置能否还原','结果是否满足判据'],'检查每次运行的复核记录']
  ].forEach(([name,q,items,action],i)=>{
    const x=64+i*588
    panel(s,x,211,564,408,i?C.navy:C.pale)
    heading(s,name,x+28,239,508,24,i?C.cyan:C.blue)
    heading(s,q,x+28,298,508,29,i?C.white:C.navy)
    items.forEach((item,j)=>{
      icon(s,['user-check','file-text','check-circle','database','sliders','gauge'][i*3+j],x+30,372+j*49,i?C.cyan:C.blue,24)
      text(s,item,x+76,369+j*49,448,36,21,i?C.white:C.ink)
    })
    rect(s,x+28,535,508,1,i?C.darkRule:C.rule)
    text(s,action,x+28,559,508,40,21,i?C.cool:C.navy,true)
  })

  divider('01','MANAGEMENT','任务协作','让接手人知道还缺什么材料','逐条翻查消息，询问交接进度','打开任务记录，查看缺项和负责人','这一部分关注交接过程。请用一次缺少材料的交付，说明谁负责补齐。')
  s=page('MANAGEMENT','交接时，谁负责补齐缺项？','示例任务 T-017 已完成复核，其他任务仍有材料待补','按未完成事项逐行确认责任人。已验收的任务仍然需要保留关联记录。')
  table(s,[['任务编号','交付内容','负责人','当前状态','下一步'],
    ['T-017','基线复现','研究员 A','已验收','归档 R-02'],
    ['T-018','参数扫描','研究员 B','待补配置','提交配置文件'],
    ['T-019','误差分析','复核人 C','待复核','核对误差范围'],
    ['T-020','结果汇总','项目负责人','待确认','确认纳入范围']
  ],{y:225,h:325,widths:[174,224,230,206,318],size:21})
  text(s,'交接要求',64,585,156,38,22,C.blue,true)
  text(s,'负责人补齐材料后，由复核人确认结果并登记运行编号。',237,585,960,44,22,C.ink)

  divider('02','RESEARCH','实验复核','用同一套条件重新运行，定位差异来源','只核对最终图表','同时核对输入版本和原始输出','请观察数据版本变化如何影响验收。即使图形相似，版本不一致也需要重新检查。')

  s=page('RESEARCH','复核演示如何定位版本差异','演示任务 T-017，从验收记录回查两次运行','现场有录屏时，从任务详情开始播放。在两个版本号同时出现时暂停，指出复核人为什么退回第一轮。')
  ;[['查找任务','打开 T-017 的验收记录。'],['比对输入','R-01 使用 D2，R-02 使用 D3。'],['确认结果','查看复核人选定的 R-02。']].forEach(([label,body],i)=>{
    const y=212+i*141
    panel(s,64,y,396,122)
    text(s,'0'+(i+1),86,y+22,52,34,22,C.blue,true)
    heading(s,label,144,y+20,285,23)
    text(s,body,86,y+72,360,38,19,C.ink)
  })
  panel(s,484,212,732,404,C.navy)
  rect(s,530,234,640,360,C.darkCard,C.soft,8,1.5,'dashed')
  text(s,'待补充真实截图或录屏',696,375,362,42,26,C.white,true)
  text(s,'16:9     /     T-017',764,435,272,38,18,C.cool)
  foot(s,'演示范围仅限模拟任务，录屏前请隐藏个人信息。')

  const n=20, before=12, after=18, pct=v=>v*100/n+'%'
  s=page('RESEARCH','如何判断一项任务能否独立复核','示例使用同一批 20 项已完成任务，对比两种交接方式','两轮由不同复核人独立执行，均不向原作者询问。各行统计通过该项检查的任务数，不能相加。')
  table(s,[['复核条件','验收依据','原交接方式','新交接方式'],
    ['找到输入','数据版本与任务要求一致','17 / 20','20 / 20'],
    ['还原配置','可读取当次运行参数','15 / 20','19 / 20'],
    ['核对输出','差异在预设范围内','16 / 20','19 / 20'],
    ['全部通过','同一任务满足以上三项',before+' / '+n,after+' / '+n]
  ],{y:222,h:340,widths:[235,443,237,237],size:21,highlight:true})
  foot(s,example+'各项检查独立计数，最后一行统计三项都通过的任务。')

  s=page('IMPACT','独立复核通过率从 '+pct(before)+' 升至 '+pct(after),'合成示例，分母为同一批 20 项任务。三项检查全部通过才计入','通过数增加了六项。这个差值来自模拟数据，不能用于推算团队真实节省的工时。')
  ;[['任务总数',n+' 项'],['原通过率',pct(before)],['新通过率',pct(after)],['通过率变化','+'+(after-before)*100/n+' 个百分点']].forEach(([label,value],i)=>{
    const x=64+i*292
    panel(s,x,212,276,122,i===3?C.navy:C.pale)
    text(s,label,x+20,230,232,30,18,i===3?C.cool:C.muted)
    heading(s,value,x+20,267,242,32,i===3?C.white:C.navy)
  })
  table(s,[['复核结果','原交接方式','新交接方式'],['通过',before+' 项',after+' 项'],['未通过',(n-before)+' 项',(n-after)+' 项'],['样本量',n+' 项',n+' 项']],{y:360,w:698,h:245,widths:[226,236,236],size:20})
  panel(s,786,360,430,245,C.navy)
  heading(s,'仍有 2 项未通过',812,390,380,26,C.white)
  text(s,'一项缺少运行配置，另一项的\n输出偏差超过预设范围。',812,460,374,74,21,C.cool)
  text(s,'两项均需人工复核。',812,550,374,38,20,C.white,true)
  foot(s,'这组示例只衡量独立复核通过率，未测量交接耗时。')

  s=page('REFLECTION','哪些问题需要人工判断？','程序检查记录是否完整，复核人决定是否接受结果','区分当前已经出现的两个失败案例和另外两类预防性检查。请讨论谁有权批准例外。')
  ;[['配置缺失','由提交人补交原配置，\n再重新运行。'],['偏差超出范围','复核人检查计算过程，\n记录差异来源。'],['同名文件混用','提交时核对版本编号，\n保留原文件。'],['验收意见不一致','保留各方意见，\n请项目负责人裁定。']].forEach(([label,body],i)=>{
    const x=64+(i%2)*356,y=214+Math.floor(i/2)*208
    panel(s,x,y,338,190)
    heading(s,label,x+22,y+26,300,23)
    text(s,body,x+22,y+89,302,86,20,C.muted)
  })
  panel(s,776,214,440,398,C.navy)
  heading(s,'处理权限',802,240,382,26,C.white)
  ;[['L1','程序提示缺项'],['L2','复核人决定是否重跑'],['L3','项目负责人批准例外']].forEach(([level,action],i)=>{
    const y=322+i*87
    text(s,level,802,y,68,42,24,C.cyan,true)
    text(s,action,868,y,328,42,22,C.white)
    if(i<2) rect(s,802,y+58,388,1,C.darkRule)
  })

  s=page('OUTLOOK','扩大试点之前要补齐哪些证据？','先复查未通过的两项任务，再评估交接耗时和跨组复现情况','请明确每项工作的负责人。独立复核通过率和耗时应分开记录，避免把通过率当作效率。')
  table(s,[['优先事项','责任人','交付物'],
    ['补交配置','原提交人','重跑记录'],['核对输出差异','复核人','偏差说明'],
    ['记录交接耗时','项目协调人','计时明细'],['组织跨组复现','项目负责人','复现报告']
  ],{x:64,y:223,w:710,h:384,widths:[242,222,246],size:20})
  panel(s,798,223,418,384,C.navy)
  heading(s,'评审时要回答',826,254,360,25,C.white)
  ;['两项异常是否查明原因？','记录成本是否可以接受？','其他组能否独立复现？'].forEach((q,i)=>{
    icon(s,['search','clock','users'][i],826,339+i*80,C.cyan,28)
    text(s,q,872,337+i*80,328,44,21,C.white)
  })

  s=dark('CLOSING','分阶段验证与推广计划','建议先批准第一阶段，等异常复查完成后再决定是否开展跨组试点。时间为示例安排。')
  text(s,'分阶段验证与推广计划',64,146,1152,86,48,C.white,true).name='Title'
  text(s,'建议先安排复查，再根据复核结果决定是否扩大范围',64,239,1152,46,23,C.cool)
  ;[['第 1 至 2 个月','复查未通过的任务','保留重跑记录和偏差说明。','file-check'],['第 3 至 6 个月','开展跨组复现','邀请另一组独立执行复核。','users'],['第 7 至 12 个月','评估推广范围','比较复核通过率和交接耗时。','gauge']].forEach(([period,title,action,id],i)=>{
    const x=64+i*392
    panel(s,x,331,368,216,i===1?C.blue:C.darkCard)
    icon(s,id,x+26,355,i===1?C.white:C.cyan,32)
    text(s,period,x+79,359,262,38,20,i===1?C.white:C.cool)
    heading(s,title,x+26,414,326,26,C.white)
    text(s,action,x+26,482,330,42,19,i===1?C.white:C.cool)
  })
  text(s,'本次请确认复查负责人和首次评审日期。',64,599,1152,52,26,C.white,true)
}
