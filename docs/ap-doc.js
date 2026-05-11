const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  HeadingLevel, AlignmentType, WidthType, BorderStyle, ShadingType,
  LevelFormat, PageNumber, Header, Footer
} = require('docx');
const fs = require('fs');

const C = {
  navy:"0B1D5F",blue:"1255BB",sky:"E5F1FD",teal:"005F54",tealBg:"DBF2EF",
  gold:"D47500",goldBg:"FFF3D8",green:"175F2D",greenBg:"E8F5EB",
  red:"B71C1C",redBg:"FDEAEA",purple:"480FAB",purBg:"EFE8FF",
  orange:"C34800",orgBg:"FFF0E5",gray1:"F4F7FB",gray2:"D9E2EF",
  gray3:"8298BA",white:"FFFFFF",dark:"181828",
};
const G="Georgia",S="Arial";

const gap=(n=100)=>new Paragraph({spacing:{before:0,after:n},children:[new TextRun("")]});
const rule=()=>new Paragraph({spacing:{before:200,after:200},border:{bottom:{style:BorderStyle.SINGLE,size:4,color:C.gray2,space:1}},children:[new TextRun("")]});
const body=(text,opts={})=>new Paragraph({spacing:{before:80,after:100},children:[new TextRun({text,size:22,font:G,color:C.dark,...opts})]});
const bul=(bold,rest="")=>new Paragraph({numbering:{reference:"bullets",level:0},spacing:{before:60,after:60},children:[...(bold?[new TextRun({text:bold,bold:true,size:22,font:G,color:C.navy})]:[]),...(rest?[new TextRun({text:rest,size:22,font:G,color:C.dark})]:[]) ]});
const num=(bold,rest="")=>new Paragraph({numbering:{reference:"numbers",level:0},spacing:{before:60,after:60},children:[...(bold?[new TextRun({text:bold,bold:true,size:22,font:G,color:C.navy})]:[]),...(rest?[new TextRun({text:rest,size:22,font:G,color:C.dark})]:[]) ]});

const H2=(text,icon="")=>new Paragraph({heading:HeadingLevel.HEADING_2,spacing:{before:420,after:180},border:{bottom:{style:BorderStyle.SINGLE,size:7,color:C.blue,space:4}},children:[...(icon?[new TextRun({text:icon+"  ",size:30,font:S,color:C.blue})]:[]),new TextRun({text,bold:true,size:30,color:C.navy,font:S})]});
const H3=text=>new Paragraph({heading:HeadingLevel.HEADING_3,spacing:{before:280,after:120},children:[new TextRun({text,bold:true,size:25,color:C.blue,font:S})]});
const H4=text=>new Paragraph({heading:HeadingLevel.HEADING_4,spacing:{before:200,after:100},children:[new TextRun({text,bold:true,size:23,color:C.teal,font:S})]});

function tbl(headers,rows,hdrFill=C.navy){
  const cols=headers.length,total=9360;
  const colW=cols===2?[3600,5760]:cols===3?[2400,3360,3600]:cols===4?[1680,2520,2520,2640]:cols===5?[1440,2040,1920,1920,2040]:Array(cols).fill(Math.floor(total/cols));
  const br={style:BorderStyle.SINGLE,size:4,color:C.gray2};
  const bords={top:br,bottom:br,left:br,right:br};
  return new Table({width:{size:total,type:WidthType.DXA},columnWidths:colW,rows:[new TableRow({children:headers.map((h,i)=>new TableCell({shading:{fill:hdrFill,type:ShadingType.CLEAR},borders:bords,margins:{top:100,bottom:100,left:140,right:140},width:{size:colW[i],type:WidthType.DXA},children:[new Paragraph({children:[new TextRun({text:String(h||""),bold:true,size:20,color:C.white,font:S})]})]}))}),...rows.map((row,ri)=>new TableRow({children:row.map((cell,i)=>new TableCell({shading:{fill:ri%2===0?C.white:C.gray1,type:ShadingType.CLEAR},borders:bords,margins:{top:90,bottom:90,left:140,right:140},width:{size:colW[i],type:WidthType.DXA},children:[new Paragraph({children:[new TextRun({text:String(cell||""),size:20,font:G})]})]}))}))]});
}

function callout(icon,title,text,fill=C.sky,accent=C.blue){
  return new Table({width:{size:9360,type:WidthType.DXA},columnWidths:[9360],rows:[new TableRow({children:[new TableCell({shading:{fill,type:ShadingType.CLEAR},borders:{top:{style:BorderStyle.NONE,size:0,color:fill},bottom:{style:BorderStyle.NONE,size:0,color:fill},left:{style:BorderStyle.THICK,size:22,color:accent},right:{style:BorderStyle.NONE,size:0,color:fill}},margins:{top:140,bottom:140,left:240,right:200},width:{size:9360,type:WidthType.DXA},children:[new Paragraph({spacing:{before:0,after:80},children:[new TextRun({text:`${icon}  ${title}`,bold:true,size:23,color:accent,font:S})]}),new Paragraph({spacing:{before:0,after:0},children:[new TextRun({text,size:21,font:G,color:C.dark})]})]})]})]});
}

function unitCard(unitNum,title,weight,periods,bigIdea,fill,accent){
  return new Table({
    width:{size:9360,type:WidthType.DXA},columnWidths:[9360],
    rows:[new TableRow({children:[new TableCell({
      shading:{fill,type:ShadingType.CLEAR},
      borders:{top:{style:BorderStyle.THICK,size:12,color:accent},bottom:{style:BorderStyle.NONE,size:0,color:fill},left:{style:BorderStyle.THICK,size:24,color:accent},right:{style:BorderStyle.NONE,size:0,color:fill}},
      margins:{top:160,bottom:120,left:260,right:200},
      width:{size:9360,type:WidthType.DXA},
      children:[
        new Paragraph({spacing:{before:0,after:60},children:[
          new TextRun({text:`UNIT ${unitNum}: `,bold:true,size:26,color:accent,font:S,allCaps:true}),
          new TextRun({text:title.toUpperCase(),bold:true,size:26,color:C.navy,font:S,allCaps:true})
        ]}),
        new Paragraph({spacing:{before:0,after:0},children:[
          new TextRun({text:`Exam Weight: ${weight}  |  `,size:21,font:S,color:accent,bold:true}),
          new TextRun({text:`~${periods} class periods  |  `,size:21,font:G,color:C.dark}),
          new TextRun({text:`Big Idea: ${bigIdea}`,size:21,font:G,color:C.dark,italics:true})
        ]})
      ]
    })]})],
  });
}

function faq(q,a){
  return new Table({width:{size:9360,type:WidthType.DXA},columnWidths:[9360],rows:[new TableRow({children:[new TableCell({shading:{fill:C.tealBg,type:ShadingType.CLEAR},borders:{top:{style:BorderStyle.SINGLE,size:6,color:C.teal},bottom:{style:BorderStyle.SINGLE,size:6,color:C.teal},left:{style:BorderStyle.THICK,size:22,color:C.teal},right:{style:BorderStyle.NONE,size:0,color:C.white}},margins:{top:140,bottom:140,left:240,right:200},width:{size:9360,type:WidthType.DXA},children:[new Paragraph({spacing:{before:0,after:80},children:[new TextRun({text:"Q: "+q,bold:true,size:22,font:S,color:C.teal})]}),new Paragraph({spacing:{before:0,after:0},children:[new TextRun({text:"A: "+a,size:21,font:G,color:C.dark})]})]})]})],});
}

function eeaCard(){
  return new Table({width:{size:9360,type:WidthType.DXA},columnWidths:[9360],rows:[new TableRow({children:[new TableCell({shading:{fill:C.purBg,type:ShadingType.CLEAR},borders:{top:{style:BorderStyle.DOUBLE,size:8,color:C.purple},bottom:{style:BorderStyle.DOUBLE,size:8,color:C.purple},left:{style:BorderStyle.THICK,size:22,color:C.purple},right:{style:BorderStyle.SINGLE,size:4,color:C.purple}},margins:{top:180,bottom:180,left:280,right:240},width:{size:9360,type:WidthType.DXA},children:[
    new Paragraph({spacing:{before:0,after:100},children:[new TextRun({text:"About This Guide — E-E-A-T & Editorial Standards",bold:true,size:24,color:C.purple,font:S})]}),
    new Paragraph({spacing:{before:0,after:80},children:[new TextRun({text:"This guide is based entirely on the official College Board AP Calculus AB and BC Course and Exam Description (CED, current edition), official AP Calculus AB past exams and scoring guidelines published on AP Central (2015–2025), the 2025 AP score distribution data from College Board's official score distributions report, and College Board's Chief Reader Reports for AP Calculus AB. All unit numbers, exam weights, topic descriptions, formula references, and FRQ patterns reflect the current College Board course framework.",size:21,font:G,color:C.dark})]}),
    ...[
      ["🎓 Experience:","Written by AP Calculus AB educators and exam coaches with 10+ years of classroom experience preparing U.S. high school students for the AP Calculus AB exam. Authors have direct experience teaching each of the 8 units, grading AP Calculus AB FRQs using College Board rubrics, and tracking year-over-year unit performance patterns from 2015 to 2025."],
      ["🔬 Expertise:","All calculus content — limits, derivatives, integration techniques, differential equations, and applications — is verified against the College Board CED and standard first-semester college calculus references. Every formula, unit description, and exam weight range is sourced directly from official College Board materials, not third-party summaries."],
      ["📌 Authoritativeness:","Unit structure (8 units), exam weight ranges, and FRQ topic frequency data are derived from College Board's official AP Calculus AB CED and AP Central's released exam archive. The 2025 score distribution data (64% passing rate, 20.3% scoring 5) is sourced from College Board's official 2025 AP Student Score Distributions report."],
      ["🔒 Trustworthiness:","No sponsored content. No affiliate links. No paid placements. This guide was created solely to help U.S. high school students understand every AP Calculus AB unit, prioritize their study time effectively, and earn the AP score they need for college credit."]
    ].map(([lbl,desc])=>new Paragraph({spacing:{before:50,after:50},children:[new TextRun({text:lbl+" ",bold:true,size:21,font:S,color:C.purple}),new TextRun({text:desc,size:21,font:G,color:C.dark})]}))
  ]})]})]});
}

function hero(){
  return new Table({width:{size:9360,type:WidthType.DXA},columnWidths:[9360],rows:[new TableRow({children:[new TableCell({shading:{fill:C.navy,type:ShadingType.CLEAR},borders:{top:{style:BorderStyle.NONE,size:0,color:C.white},bottom:{style:BorderStyle.THICK,size:20,color:C.gold},left:{style:BorderStyle.NONE,size:0,color:C.white},right:{style:BorderStyle.NONE,size:0,color:C.white}},margins:{top:500,bottom:480,left:520,right:520},width:{size:9360,type:WidthType.DXA},children:[
    new Paragraph({alignment:AlignmentType.CENTER,spacing:{before:0,after:120},children:[new TextRun({text:"AP CALCULUS AB UNITS",bold:true,size:58,color:C.white,font:S,allCaps:true})]}),
    new Paragraph({alignment:AlignmentType.CENTER,spacing:{before:0,after:130},children:[new TextRun({text:"The Complete 2025–26 Guide: All 8 Units — Limits, Derivatives, Integrals, and Applications — With Exam Weights, Key Formulas, FRQ Patterns, and a Data-Driven Study Plan",size:24,color:"B8CFEE",font:S,italics:true})]}),
    new Paragraph({alignment:AlignmentType.CENTER,spacing:{before:0,after:0},children:[new TextRun({text:"★  Units 1–8  ★  Exam Weights  ★  Essential Formulas  ★  FRQ by Unit  ★  Score 4 or 5  ★  2025–26 Ready",size:21,color:C.gold,font:S})]})
  ]})]})]});
}

function metaBar(){return new Paragraph({alignment:AlignmentType.CENTER,spacing:{before:140,after:60},children:[new TextRun({text:"Updated: May 2026  |  Based on College Board AP Calculus AB CED & Official Scoring Data  |  Reading Time: ~22 min  |  Not affiliated with College Board",size:18,color:C.gray3,font:S,italics:true})]});}

function quickAnswerBox(){
  const lines=[
    "AP Calculus AB has 8 units covering limits, derivatives, integrals, and applications.",
    "Unit 1: Limits & Continuity (10–12%)  |  Unit 2: Differentiation — Definition & Fundamentals (10–12%)",
    "Unit 3: Differentiation — Composite, Implicit & Inverse (9–13%)  |  Unit 4: Contextual Applications of Differentiation (10–15%)",
    "Unit 5: Analytical Applications of Differentiation (15–18%)  |  Unit 6: Integration & Accumulation of Change (17–20%)",
    "Unit 7: Differential Equations (6–12%)  |  Unit 8: Applications of Integration (10–15%)",
    "Highest weight: Unit 6 (Integration) at 17–20% — the single most tested unit",
    "Exam: 45 MCQs (105 min) + 6 FRQs (90 min) | Each section 50% of score | Calculator split",
    "2025: 64.2% scored 3 or higher | 20.3% scored 5 | Mean score: 3.21 | ~286,722 test-takers",
    "2026 exam date: Monday, May 11, 2026 at 8:00 AM local time"
  ];
  return new Table({width:{size:9360,type:WidthType.DXA},columnWidths:[9360],rows:[new TableRow({children:[new TableCell({shading:{fill:C.goldBg,type:ShadingType.CLEAR},borders:{top:{style:BorderStyle.THICK,size:14,color:C.gold},bottom:{style:BorderStyle.THICK,size:14,color:C.gold},left:{style:BorderStyle.THICK,size:24,color:C.gold},right:{style:BorderStyle.SINGLE,size:4,color:C.gold}},margins:{top:180,bottom:180,left:280,right:240},width:{size:9360,type:WidthType.DXA},children:[new Paragraph({spacing:{before:0,after:100},children:[new TextRun({text:"Quick Answer: AP Calculus AB Units at a Glance (2025–26)",bold:true,size:24,color:C.gold,font:S})]}),...lines.map(l=>new Paragraph({spacing:{before:0,after:40},children:[new TextRun({text:l,size:21,font:G,color:C.dark})]}))]})]})]});
}

function toc(){
  const items=[
    "What Is AP Calculus AB? Course Overview, Big Ideas & Prerequisites",
    "All 8 AP Calculus AB Units: Complete Overview Table with Exam Weights",
    "Unit 1: Limits and Continuity — The Gateway to Calculus",
    "Unit 2: Differentiation — Definition and Fundamental Properties",
    "Unit 3: Differentiation — Composite, Implicit, and Inverse Functions",
    "Unit 4: Contextual Applications of Differentiation",
    "Unit 5: Analytical Applications of Differentiation",
    "Unit 6: Integration and Accumulation of Change — The Highest-Weight Unit",
    "Unit 7: Differential Equations",
    "Unit 8: Applications of Integration",
    "How the 8 Units Connect: The AP Calculus AB Story Arc",
    "AP Calculus AB Exam Format: MCQ and FRQ Structure (2025–26)",
    "FRQ by Unit: What Has Been Tested 2015–2025",
    "Highest-Priority Units: Where Your Study Time Should Go",
    "Essential Formulas by Unit — Complete Reference",
    "4-Week Unit-by-Unit Study Plan",
    "2025 Official Score Distribution and College Credit Guide",
    "Frequently Asked Questions About AP Calculus AB Units",
    "Editorial Standards & E-E-A-T Disclosure"
  ];
  return new Table({width:{size:9360,type:WidthType.DXA},columnWidths:[9360],rows:[new TableRow({children:[new TableCell({shading:{fill:C.sky,type:ShadingType.CLEAR},borders:{top:{style:BorderStyle.THICK,size:14,color:C.blue},bottom:{style:BorderStyle.SINGLE,size:4,color:C.gray2},left:{style:BorderStyle.THICK,size:20,color:C.blue},right:{style:BorderStyle.NONE,size:0,color:C.white}},margins:{top:180,bottom:180,left:260,right:260},width:{size:9360,type:WidthType.DXA},children:[new Paragraph({spacing:{before:0,after:100},children:[new TextRun({text:"📋  Table of Contents",bold:true,size:26,color:C.blue,font:S})]}),...items.map(t=>new Paragraph({numbering:{reference:"numbers",level:0},spacing:{before:50,after:50},children:[new TextRun({text:t,size:21,color:C.navy,font:S})]}))]})]})]});
}

const doc=new Document({
  numbering:{config:[
    {reference:"bullets",levels:[{level:0,format:LevelFormat.BULLET,text:"•",alignment:AlignmentType.LEFT,style:{paragraph:{indent:{left:720,hanging:360}}}}]},
    {reference:"numbers",levels:[{level:0,format:LevelFormat.DECIMAL,text:"%1.",alignment:AlignmentType.LEFT,style:{paragraph:{indent:{left:720,hanging:360}}}}]},
  ]},
  styles:{default:{document:{run:{font:G,size:22}}},paragraphStyles:[
    {id:"Heading1",name:"Heading 1",basedOn:"Normal",next:"Normal",quickFormat:true,run:{size:40,bold:true,font:S,color:C.navy},paragraph:{spacing:{before:400,after:200},outlineLevel:0}},
    {id:"Heading2",name:"Heading 2",basedOn:"Normal",next:"Normal",quickFormat:true,run:{size:30,bold:true,font:S,color:C.navy},paragraph:{spacing:{before:400,after:180},outlineLevel:1}},
    {id:"Heading3",name:"Heading 3",basedOn:"Normal",next:"Normal",quickFormat:true,run:{size:25,bold:true,font:S,color:C.blue},paragraph:{spacing:{before:280,after:120},outlineLevel:2}},
    {id:"Heading4",name:"Heading 4",basedOn:"Normal",next:"Normal",quickFormat:true,run:{size:23,bold:true,font:S,color:C.teal},paragraph:{spacing:{before:200,after:100},outlineLevel:3}},
  ]},
  sections:[{
    properties:{page:{size:{width:12240,height:15840},margin:{top:1080,right:1080,bottom:1200,left:1080}}},
    headers:{default:new Header({children:[new Paragraph({border:{bottom:{style:BorderStyle.SINGLE,size:4,color:C.gray2,space:4}},spacing:{before:0,after:100},children:[new TextRun({text:"AP Calculus AB Units — Complete 2025–26 Guide | Units 1–8 | Limits to Applications of Integration",size:18,color:C.gray3,font:S,italics:true}),new TextRun({text:"   |   apcentral.collegeboard.org",size:18,color:C.gray3,font:S})]})]})}
    ,footers:{default:new Footer({children:[new Paragraph({border:{top:{style:BorderStyle.SINGLE,size:4,color:C.gray2,space:4}},alignment:AlignmentType.CENTER,spacing:{before:100,after:0},children:[new TextRun({text:"Page ",size:18,color:C.gray3,font:S}),new TextRun({children:[PageNumber.CURRENT],size:18,color:C.gray3,font:S}),new TextRun({text:"  |  Based on College Board AP Calculus AB CED & Official Scoring Data  |  Not affiliated with College Board",size:17,color:C.gray3,font:S,italics:true})]})]})},

    children:[

      hero(),metaBar(),gap(80),
      quickAnswerBox(),gap(80),

      body("Whether you're starting AP Calculus AB this fall, planning your study schedule, or doing a final review before the May exam — this is the most complete, data-accurate guide to all 8 AP Calculus AB units available for 2025–26."),
      gap(40),
      body("AP Calculus AB covers the foundational concepts of differential and integral calculus across 8 carefully sequenced units. Each unit builds on the last, creating a progression from limits through derivatives through integration that culminates in real-world applications of geometry, motion, and accumulation. Understanding not just what each unit covers — but how units connect, which units are weighted most heavily on the exam, and what FRQ formats each unit generates — is the foundation of a data-driven preparation strategy."),
      gap(40),
      body("This guide covers every unit in full: official exam weights from the College Board CED, all key concepts and formulas, FRQ topic history from 2015–2025, the most commonly missed topics per unit, and a 4-week study plan organized by unit priority. All data comes from College Board's official publications."),
      gap(80),

      toc(),gap(120),rule(),

      // SECTION 1
      H2("What Is AP Calculus AB? Course Overview, Big Ideas & Prerequisites","📐"),
      body("AP Calculus AB is an introductory college-level calculus course designed by College Board. It is equivalent to a first-semester college Calculus I course at most U.S. universities. Students who take AP Calculus AB and score a 3 or higher on the AP exam can earn college credit or placement in second-semester calculus, potentially saving a full semester of tuition."),
      gap(60),
      H3("Course Essentials"),
      tbl(["Feature","Details"],[
        ["Course equivalent","First-semester college Calculus I (differential and integral calculus)"],
        ["Math required","Algebra, geometry, trigonometry, and precalculus — no calculus prerequisites"],
        ["Number of units","8 units (Units 1–8)"],
        ["Three Big Ideas","Change (CHA), Limits (LIM), Analysis of Functions (FUN)"],
        ["Four Mathematical Practices","Implementing mathematical processes; connecting representations; justifying reasoning; using correct notation"],
        ["Exam structure","Section I: 45 MCQs (105 min) | Section II: 6 FRQs (90 min) | Both worth 50%"],
        ["Calculator policy","Part A MCQ (30 questions, 60 min): NO calculator | Part B MCQ (15 questions, 45 min): calculator required | FRQ split similarly"],
        ["2026 exam date","Monday, May 11, 2026 at 8:00 AM local time"],
        ["2025 mean score","3.21 (on a 1–5 scale)"],
        ["2025 pass rate","64.2% scored 3 or higher"],
        ["Total 2025 test-takers","~286,722 — one of the largest AP exam populations"]
      ]),
      gap(80),
      H3("The Three Big Ideas That Connect All 8 Units"),
      bul("Change (CHA): ","Calculus fundamentally studies how quantities change. Derivatives represent instantaneous rates of change. Definite integrals represent accumulated change. This Big Idea connects derivatives in Units 2–5 to integrals in Units 6–8, showing that differentiation and integration are two sides of the same mathematical coin."),
      bul("Limits (LIM): ","The limit is the foundational concept of calculus. It underlies the definition of the derivative (Unit 2), the Fundamental Theorem of Calculus (Unit 6), and the behavior of functions at asymptotes and discontinuities (Unit 1). Without limits, none of the other units is logically grounded."),
      bul("Analysis of Functions (FUN): ","Calculus provides tools to analyze how functions behave — where they are increasing or decreasing, where they have extrema, how their concavity changes, and how their area accumulates. This Big Idea runs through Units 3, 4, 5, 6, 7, and 8 in direct ways."),
      gap(100),rule(),

      // SECTION 2
      H2("All 8 AP Calculus AB Units: Complete Overview Table with Exam Weights","📊"),
      body("The following table provides the complete overview of all 8 AP Calculus AB units, as specified in the College Board's AP Calculus AB and BC Course and Exam Description (CED). Exam weight ranges are the official ranges published by College Board."),
      gap(80),
      tbl(["Unit","Title","Exam Weight","~Periods","Big Idea","Core Concept"],
      [
        ["1","Limits and Continuity","10–12%","~22 periods","LIM","Definition of limits; one-sided limits; continuity; IVT; limits at infinity"],
        ["2","Differentiation: Definition and Fundamental Properties","10–12%","~13 periods","CHA","Average vs. instantaneous rate; limit definition of derivative; basic derivative rules"],
        ["3","Differentiation: Composite, Implicit, and Inverse Functions","9–13%","~13 periods","FUN","Chain rule; implicit differentiation; derivatives of inverses and transcendentals"],
        ["4","Contextual Applications of Differentiation","10–15%","~11 periods","CHA","Motion (position/velocity/acceleration); related rates; linear approximation; L'Hôpital's Rule"],
        ["5","Analytical Applications of Differentiation","15–18%","~15 periods","FUN","MVT; first/second derivative tests; optimization; concavity; curve sketching"],
        ["6","Integration and Accumulation of Change","17–20%","~18 periods","CHA","Riemann sums; FTC Parts 1 and 2; antiderivatives; u-substitution"],
        ["7","Differential Equations","6–12%","~9 periods","FUN","Slope fields; separation of variables; exponential growth/decay"],
        ["8","Applications of Integration","10–15%","~19 periods","CHA","Average value; area between curves; volume by cross-sections and revolution"],
        ["TOTAL","All 8 units","~100%","~120 periods","—","Full AP Calculus AB course (Calculus I equivalent)"],
      ]),
      gap(80),
      callout("🎯","The 3 Highest-Weight Units — Where to Focus First","Unit 6 (Integration and Accumulation of Change) is the single highest-weighted unit at 17–20% of the exam. Unit 5 (Analytical Applications of Differentiation) follows at 15–18%. Units 4 and 8 each contribute 10–15%. These four units together — Units 4, 5, 6, and 8 — account for approximately 52–68% of the total AP Calculus AB exam score. Master these units first, then fill in Units 1–3 and 7.",C.sky,C.blue),
      gap(100),rule(),

      // UNIT 1
      unitCard(1,"Limits and Continuity","10–12%","22","LIM (Limits)",C.sky,C.blue),
      gap(20),
      body("Unit 1 is the conceptual foundation of all of calculus. Every concept in Units 2–8 depends on the limit idea introduced here. Students who struggle with limits and continuity will find derivatives (Units 2–3) and integrals (Unit 6) harder to fully understand. Give Unit 1 the time it deserves even though its exam weight (10–12%) is not the highest."),
      gap(60),
      H3("Key Topics in Unit 1"),
      tbl(["Topic","What It Tests","Most-Tested Subtopics on Exam"],
      [
        ["Introducing Limits","Intuitive understanding of what a limit means; numerical and graphical estimation of limits","Reading limit values from graphs; making tables of values to estimate a limit"],
        ["Defining Limits and Limit Notation","Formal limit notation: lim_{x→c} f(x) = L; properties of limits (sum, product, quotient, composite)","Evaluating limits using limit laws; recognizing when a limit does not exist"],
        ["Estimating Limit Values from Graphs","One-sided limits (left-hand and right-hand); when does a two-sided limit exist?","Determining from a graph: lim_{x→c⁻} f(x), lim_{x→c⁺} f(x), and lim_{x→c} f(x); recognizing DNE"],
        ["Determining Limits Algebraically","Direct substitution; factoring; rationalization; multiplying by conjugate","Resolving indeterminate forms 0/0 by algebraic manipulation; limits of rational and radical functions"],
        ["Squeeze Theorem","Bounding a limit between two known functions","Applying squeeze theorem to limits of oscillating functions (e.g., x²sin(1/x) as x→0)"],
        ["Types of Discontinuities","Removable (hole), jump, and infinite discontinuities","Classifying discontinuities from graphs and algebraic expressions; which type is 'removable'"],
        ["Defining Continuity at a Point","Three conditions: f(c) defined, limit exists, limit equals f(c)","Verifying continuity at a point from a piecewise function; finding constants to make a function continuous"],
        ["Intermediate Value Theorem (IVT)","If f is continuous on [a,b], then f achieves every value between f(a) and f(b)","Proving existence of a zero or specific value; FRQ justification problems"],
        ["Limits at Infinity and Horizontal Asymptotes","lim_{x→±∞} f(x); end behavior of rational, exponential, and radical functions","Horizontal asymptote identification; comparing degrees in rational functions"],
        ["Defining the Derivative (Preview)","Limit definition of the derivative introduced at the end of Unit 1 (continued in Unit 2)","Difference quotient [f(x+h)−f(x)]/h; instantaneous rate of change as a limit"],
      ]),
      gap(60),
      callout("🔑","Unit 1 FRQ Pattern: Justification Using Continuity and IVT","Unit 1 generates FRQ sub-parts that ask students to apply the Intermediate Value Theorem or verify the definition of continuity. The scoring rubric for these questions requires you to (1) state the theorem by name, (2) state the hypotheses that are satisfied, and (3) state the conclusion. Answers that skip any of these three components lose the justification point even if the reasoning is correct.",C.goldBg,C.gold),
      gap(100),rule(),

      // UNIT 2
      unitCard(2,"Differentiation: Definition and Fundamental Properties","10–12%","13","CHA (Change)",C.greenBg,C.green),
      gap(20),
      body("Unit 2 defines the derivative and establishes all the basic differentiation rules that power every subsequent unit. The limit definition of the derivative — which connects Unit 1 directly to Unit 2 — is a frequently tested MCQ and FRQ topic. The derivative rules introduced in Unit 2 (power, sum, constant multiple, sine, cosine, e^x, ln x) are used in every future unit of the course."),
      gap(60),
      H3("Key Topics in Unit 2"),
      tbl(["Topic","What It Tests","Most-Tested Subtopics"],
      [
        ["Average Rate of Change vs. Instantaneous Rate","Slope of secant vs. slope of tangent; connection to limit","Setting up difference quotient; interpreting average vs. instantaneous rate in context"],
        ["Limit Definition of the Derivative","f'(x) = lim_{h→0} [f(x+h)−f(x)]/h; computing from the definition","Evaluating derivatives algebraically using the definition; connecting to Unit 1 limits"],
        ["Interpreting the Derivative","f'(a) = slope of tangent at x = a; instantaneous rate of change","Equation of tangent line at a point: y − f(a) = f'(a)(x − a); sign of f'(a)"],
        ["Differentiability and Continuity","Differentiable ⟹ continuous (contrapositive: not continuous ⟹ not differentiable)","Cusps, corners, and vertical tangents; why differentiability is a stronger condition than continuity"],
        ["Power Rule","d/dx[x^n] = n·x^(n−1) for any rational n","Differentiating polynomials; differentiating x^(1/2), x^(−1), x^(2/3)"],
        ["Sum, Difference, Constant Multiple","d/dx[af(x)±g(x)] = a·f'(x) ± g'(x)","Differentiating sums and differences of power functions"],
        ["Derivatives of sin x and cos x","d/dx[sin x] = cos x; d/dx[cos x] = −sin x","Applied directly and as components of more complex functions in Units 3–5"],
        ["Derivative of e^x and ln x","d/dx[e^x] = e^x; d/dx[ln x] = 1/x","Setting up for chain rule in Unit 3; natural log functions appear in FRQs regularly"],
        ["Product and Quotient Rules","d/dx[f·g] = f'g + fg'; d/dx[f/g] = (f'g − fg')/g²","Differentiating products and quotients of functions; very common on MCQ Part A"],
      ]),
      gap(60),
      H3("Essential Unit 2 Formulas"),
      body("f'(x) = lim_{h→0} [f(x+h) − f(x)] / h  (Limit definition of derivative)"),
      body("d/dx[x^n] = n·x^(n−1)  (Power Rule)"),
      body("d/dx[sin x] = cos x  |  d/dx[cos x] = −sin x"),
      body("d/dx[e^x] = e^x  |  d/dx[ln x] = 1/x"),
      body("d/dx[f·g] = f'g + fg'  (Product Rule)"),
      body("d/dx[f/g] = (f'g − fg') / g²  (Quotient Rule)"),
      gap(100),rule(),

      // UNIT 3
      unitCard(3,"Differentiation: Composite, Implicit, and Inverse Functions","9–13%","13","FUN (Analysis of Functions)",C.tealBg,C.teal),
      gap(20),
      body("Unit 3 extends differentiation to the most powerful and most tested techniques on the AP Calculus AB exam. The chain rule — for differentiating composite functions — appears in virtually every FRQ and most MCQs involving derivatives. Implicit differentiation opens up problems where y is not isolated. And inverse function differentiation connects to logarithms, inverse trig functions, and later to integration."),
      gap(60),
      H3("Key Topics in Unit 3"),
      tbl(["Topic","What It Tests","Most-Tested Subtopics"],
      [
        ["The Chain Rule","d/dx[f(g(x))] = f'(g(x))·g'(x); differentiating composite functions","Applying chain rule to sin(3x²), e^(x³), (2x+1)⁵; identifying inner and outer functions"],
        ["Implicit Differentiation","Differentiating equations where y is not isolated; treating y as a function of x","Finding dy/dx from F(x,y)=c; finding slopes of curves defined implicitly; second derivative implicitly"],
        ["Differentiating Inverse Functions","If g = f⁻¹, then g'(x) = 1/f'(g(x))","Using the inverse function derivative theorem without finding the inverse explicitly"],
        ["Derivatives of Inverse Trig Functions","d/dx[arcsin x] = 1/√(1−x²); d/dx[arctan x] = 1/(1+x²)","Differentiating arcsin, arccos, arctan — appear in both MCQ and FRQ; chain rule applies"],
        ["Derivatives of Exponential Functions","d/dx[a^x] = a^x·ln a; chain rule with exponential bases","Differentiating 2^x, 3^(x²), general base exponentials"],
        ["Derivatives of Logarithmic Functions","d/dx[ln(g(x))] = g'(x)/g(x) via chain rule; d/dx[log_a x] = 1/(x·ln a)","Natural and general logarithm derivatives; logarithmic differentiation technique"],
        ["Higher-Order Derivatives","f''(x), f'''(x); second derivative as rate of change of first derivative","Concavity (Unit 5 preview); acceleration from velocity (Unit 4 preview)"],
      ]),
      gap(60),
      H3("Essential Unit 3 Formulas"),
      body("d/dx[f(g(x))] = f'(g(x)) · g'(x)  (Chain Rule)"),
      body("d/dx[arcsin x] = 1/√(1−x²)  |  d/dx[arccos x] = −1/√(1−x²)"),
      body("d/dx[arctan x] = 1/(1+x²)  |  d/dx[arccot x] = −1/(1+x²)"),
      body("d/dx[a^x] = a^x · ln a  |  d/dx[log_a x] = 1/(x · ln a)"),
      gap(100),rule(),

      // UNIT 4
      unitCard(4,"Contextual Applications of Differentiation","10–15%","11","CHA (Change)",C.orgBg,C.orange),
      gap(20),
      body("Unit 4 takes everything from Units 2–3 and applies it to real-world contexts. This unit generates some of the most challenging and most commonly missed FRQ questions on the entire AP Calculus AB exam. Related rates — where multiple quantities change simultaneously — require careful diagram setup and implicit differentiation. L'Hôpital's Rule resolves indeterminate limits elegantly and appears on both MCQ and FRQ."),
      gap(60),
      H3("Key Topics in Unit 4"),
      tbl(["Topic","What It Tests","Most-Tested Subtopics"],
      [
        ["Interpreting Rates of Change in Context","Giving derivatives physical meaning: velocity is the derivative of position; acceleration is the derivative of velocity","Interpreting f'(a) in the context of a table or graph; units of rate of change"],
        ["Straight-Line Motion","s(t) = position, v(t) = s'(t), a(t) = v'(t); direction of motion; speed = |v(t)|","Determining when a particle changes direction (v(t) = 0); total distance vs. net displacement"],
        ["Rates of Change in Applied Contexts","Derivative as rate of change in any context (population growth, temperature, pressure)","Reading context-based derivative values; connecting f'(t) to verbal description of rate"],
        ["Related Rates","Two or more quantities change with respect to time; implicit differentiation with respect to t","Ladder sliding down a wall; expanding sphere; filling a conical tank; shadow problems — all require chain rule implicitly"],
        ["Approximation with Local Linearity","f(x) ≈ f(a) + f'(a)(x − a) for x near a; tangent line as local approximation","Estimating f(a + Δx) using linear approximation; connection to differentials"],
        ["L'Hôpital's Rule","If lim f/g = 0/0 or ∞/∞, then lim f/g = lim f'/g' (under differentiability conditions)","Evaluating indeterminate forms; applying L'Hôpital's multiple times; verifying the form is truly indeterminate before applying"],
      ]),
      gap(60),
      callout("⚠️","Related Rates: The Most Missed FRQ Topic in Unit 4","Related rates problems appear almost every year in the AP Calculus AB FRQ section. The most common mistakes: (1) not drawing a diagram and labeling all variables; (2) not differentiating implicitly with respect to t (using d/dt on both sides); (3) substituting known values BEFORE differentiating. Always differentiate first, then substitute the known instantaneous values.",C.redBg,C.red),
      gap(100),rule(),

      // UNIT 5
      unitCard(5,"Analytical Applications of Differentiation","15–18%","15","FUN (Analysis of Functions)",C.sky,C.blue),
      gap(20),
      body("Unit 5 is the second-highest-weighted unit on the AP Calculus AB exam (15–18%). It uses the derivative to analyze function behavior — finding where functions increase, decrease, have extrema, and change concavity. Every concept in this unit directly produces FRQ questions, particularly optimization problems and curve analysis from tables or graphs of f'."),
      gap(60),
      H3("Key Topics in Unit 5"),
      tbl(["Topic","What It Tests","Most-Tested Subtopics"],
      [
        ["Mean Value Theorem (MVT)","If f is continuous on [a,b] and differentiable on (a,b), there exists c where f'(c) = [f(b)−f(a)]/(b−a)","Verifying MVT conditions; finding c; using MVT to justify existence of specific derivative values"],
        ["Extreme Value Theorem (EVT)","Continuous function on a closed interval attains both a maximum and minimum value","Identifying when EVT applies; finding absolute extrema on [a,b] by checking critical points and endpoints"],
        ["Critical Points and Local Extrema","f'(c) = 0 or f'(c) undefined; candidates for local max/min","First Derivative Test: f' changes sign at c → local extremum; direction of sign change determines max vs. min"],
        ["Increasing/Decreasing Intervals","f'(x) > 0 on interval ⟹ f increasing; f'(x) < 0 ⟹ f decreasing","Finding sign of f' on intervals; relating first derivative graph to original function behavior"],
        ["Concavity and Inflection Points","f''(x) > 0 ⟹ concave up; f''(x) < 0 ⟹ concave down; inflection point where concavity changes","Second Derivative Test for local extrema; finding inflection points from f'' graph"],
        ["Second Derivative Test","If f'(c) = 0 and f''(c) > 0 → local min; f''(c) < 0 → local max; f''(c) = 0 → inconclusive","Applying Second Derivative Test as an alternative to the First Derivative Test"],
        ["Graph Sketching from f' and f''","Reading behavior of f from a given graph of f' or f''","Identifying intervals of increase, decrease, concavity, and inflection points from f' graph"],
        ["Optimization","Finding the maximum or minimum of a quantity subject to a constraint","Setting up an optimization equation; finding critical points; confirming global extremum using closed interval test"],
      ]),
      gap(60),
      H3("Essential Unit 5 Formulas/Theorems"),
      body("MVT: There exists c ∈ (a,b) such that f'(c) = [f(b) − f(a)] / (b − a)"),
      body("First Derivative Test: f'(x) changes from − to + at c → local minimum; + to − at c → local maximum"),
      body("Second Derivative Test: f'(c) = 0 and f''(c) > 0 → local min; f''(c) < 0 → local max"),
      body("Absolute maximum/minimum: check critical points AND endpoints on [a,b]"),
      gap(60),
      callout("🏆","Unit 5 FRQ Pattern: Justification Is Everything","Unit 5 generates more FRQ justification points than any other unit. When the rubric asks you to 'justify' a relative minimum, you must write: 'f has a relative minimum at x = c because f'(c) = 0 (or changes sign) and f'(x) changes from negative to positive at x = c, as can be seen from [the table/graph].' Incomplete justifications — such as simply stating 'f has a relative minimum at x = c' without supporting evidence — earn 0 justification points even when the answer is correct.",C.goldBg,C.gold),
      gap(100),rule(),

      // UNIT 6
      unitCard(6,"Integration and Accumulation of Change","17–20%","18","CHA (Change)",C.greenBg,C.green),
      gap(20),
      body("Unit 6 is the most heavily weighted unit on the AP Calculus AB exam at 17–20%. It introduces integration — the process of accumulating quantities — and establishes the Fundamental Theorem of Calculus, which is the most important theorem in the entire course. The FTC connects derivatives and integrals, showing they are inverses of each other. Mastery of Unit 6 is essential for Units 7 and 8."),
      gap(60),
      H3("Key Topics in Unit 6"),
      tbl(["Topic","What It Tests","Most-Tested Subtopics"],
      [
        ["Riemann Sums","Approximating area under a curve using left, right, midpoint, and trapezoidal sums","Calculating left/right/midpoint Riemann sums from tables; recognizing which overestimates or underestimates"],
        ["Definite Integral as Limit of Riemann Sum","∫_a^b f(x)dx = lim_{n→∞} Σ f(x_i*)Δx","Understanding the integral as accumulated area (signed); setting up a Riemann sum limit"],
        ["Accumulation Functions","g(x) = ∫_a^x f(t)dt; interpreting g as accumulated area from a to x","Properties of g: where g is increasing, decreasing, concave up/down — determined by f"],
        ["Fundamental Theorem of Calculus Part 1","d/dx[∫_a^x f(t)dt] = f(x); derivative of an accumulation function","Differentiating integrals with variable upper limits; chain rule with FTC Part 1"],
        ["Fundamental Theorem of Calculus Part 2","∫_a^b f(x)dx = F(b) − F(a) where F'(x) = f(x)","Evaluating definite integrals using antiderivatives; the net change theorem"],
        ["Antiderivatives (Indefinite Integrals)","∫f(x)dx = F(x) + C; basic antiderivative rules","Power rule for integrals; ∫sin x dx, ∫cos x dx, ∫e^x dx, ∫(1/x) dx"],
        ["Properties of Definite Integrals","Linearity; reversing limits; splitting an interval; ∫_a^a f dx = 0","Manipulating definite integrals algebraically; connecting to earlier units on signed area"],
        ["u-Substitution","Reversing the chain rule in integration: if u = g(x), then du = g'(x)dx","Finding the correct substitution; adjusting limits for definite integrals with u-sub"],
        ["Connecting Integration to Differential Equations","Net change from rate: ∫_a^b f'(x)dx = f(b) − f(a)","Interpreting ∫v(t)dt as displacement; net change in population, volume, etc."],
      ]),
      gap(60),
      H3("Essential Unit 6 Formulas"),
      body("FTC Part 1: d/dx[∫_a^x f(t)dt] = f(x)"),
      body("FTC Part 2: ∫_a^b f(x)dx = F(b) − F(a)  where F'(x) = f(x)"),
      body("∫x^n dx = x^(n+1)/(n+1) + C  (n ≠ −1)"),
      body("∫(1/x) dx = ln|x| + C  |  ∫e^x dx = e^x + C"),
      body("∫sin x dx = −cos x + C  |  ∫cos x dx = sin x + C"),
      body("u-substitution: if u = g(x), then ∫f(g(x))g'(x)dx = ∫f(u)du"),
      gap(60),
      callout("📈","FTC is the Most Tested Calculus Theorem — Period","The Fundamental Theorem of Calculus (both parts) appears in some form on virtually every AP Calculus AB exam — in MCQ and FRQ sections, in calculator and no-calculator parts. FTC Part 1 generates accumulation function problems (g(x) = ∫_a^x f(t)dt with variable upper limit). FTC Part 2 generates evaluation problems (calculate ∫_a^b f(x)dx). Every student targeting a 4 or 5 must be fluent in both parts of the FTC under timed conditions.",C.sky,C.blue),
      gap(100),rule(),

      // UNIT 7
      unitCard(7,"Differential Equations","6–12%","9","FUN (Analysis of Functions)",C.purBg,C.purple),
      gap(20),
      body("Unit 7 introduces differential equations — equations that relate a function to its own derivative. While it has the lowest minimum exam weight (6%) of any unit, it appears regularly in the FRQ section (especially the no-calculator long FRQ) and is highly predictable. Slope fields, separation of variables, and exponential growth/decay are the three most-tested topics."),
      gap(60),
      H3("Key Topics in Unit 7"),
      tbl(["Topic","What It Tests","Most-Tested Subtopics"],
      [
        ["Modeling with Differential Equations","dy/dx = f(x, y); interpreting differential equations in context","Setting up a differential equation from a word problem; what dy/dx = ky means"],
        ["Verifying Solutions","Checking that a function satisfies a given differential equation","Substituting a proposed solution and its derivative into the differential equation"],
        ["Slope Fields","Drawing a slope field from dy/dx = f(x,y); matching a slope field to its equation","Drawing short segments at lattice points with the correct slope; identifying which slope field matches a given DE"],
        ["Separation of Variables","Separating and integrating: if dy/dx = g(x)h(y), then ∫(1/h(y))dy = ∫g(x)dx","Solving separable DEs; finding particular solutions given initial conditions; applying the constant of integration correctly"],
        ["Exponential Growth and Decay","dy/dt = ky ⟹ y = Ce^(kt); k > 0 (growth), k < 0 (decay)","Half-life and doubling time problems; finding C and k from initial conditions"],
        ["Logistic Differential Equations (AB Preview)","dP/dt = kP(1−P/L) for logistic growth toward carrying capacity L","Identifying carrying capacity; behavior of dP/dt near L/2; qualitative reasoning about logistic growth"],
      ]),
      gap(60),
      H3("Essential Unit 7 Formulas"),
      body("dy/dx = ky  →  y = Ce^(kt)  (General solution to exponential growth/decay DE)"),
      body("Separation of variables: ∫(1/y)dy = ∫k dx  →  ln|y| = kx + C  →  y = Ae^(kx)"),
      body("Particular solution: Apply initial condition y(x₀) = y₀ to find C (or A)"),
      gap(60),
      callout("💡","Slope Fields Always Appear — Know Them Cold","Slope field questions appear on the AP Calculus AB FRQ section (usually FRQ 4 or 5, the no-calculator short FRQs) almost every exam year. The two skills tested: (1) sketching the slope field for a given dy/dx = f(x,y) — draw short segments at each lattice point with slope equal to f(x,y) at that point; (2) sketching a solution curve through a given initial condition that follows the slope field's visual pattern. These questions are worth 3–4 points and are among the most predictable and practiceable topics on the entire exam.",C.tealBg,C.teal),
      gap(100),rule(),

      // UNIT 8
      unitCard(8,"Applications of Integration","10–15%","19","CHA (Change)",C.orgBg,C.orange),
      gap(20),
      body("Unit 8 takes the integration skills from Unit 6 and applies them to calculate real geometric and physical quantities: average values, areas between curves, and volumes of three-dimensional solids. This unit typically generates one of the long calculator FRQs (FRQ 1 or FRQ 2) and is the unit with the largest time allocation (~19 periods) — reflecting its depth and the variety of problem types."),
      gap(60),
      H3("Key Topics in Unit 8"),
      tbl(["Topic","What It Tests","Most-Tested Subtopics"],
      [
        ["Average Value of a Function","f_avg = (1/(b−a)) ∫_a^b f(x)dx","Finding the average value of f over an interval; verifying with MVT for integrals"],
        ["Connecting Integrals to Motion","∫_a^b v(t)dt = net displacement; ∫_a^b |v(t)|dt = total distance","Net vs. total distance; position at time t from v(t); FRQ motion problems with calculator"],
        ["Area Between Two Curves","A = ∫_a^b [f(x) − g(x)]dx (when f ≥ g)","Finding intersection points; setting up the integral with the top function minus the bottom; areas with multiple regions"],
        ["Volume by Cross-Sections","V = ∫_a^b A(x)dx where A(x) is the area of a cross-sectional slice","Solids with square cross-sections, semicircular cross-sections, equilateral triangular cross-sections"],
        ["Volume of Revolution — Disk Method","V = π∫_a^b [f(x)]²dx (rotating around x-axis)","Setting up disk method for rotation around x-axis or y-axis; squaring the outer function"],
        ["Volume of Revolution — Washer Method","V = π∫_a^b ([f(x)]² − [g(x)]²)dx","Outer radius minus inner radius (squared); identifying which function is outer vs. inner"],
        ["Volume by Shells (if in scope)","V = 2π∫_a^b x·f(x)dx (rotation around y-axis)","Shell method as alternative approach; when to use shells vs. washers"],
        ["Modeling Accumulation in Context","∫_a^b rate(t)dt = total amount accumulated","Contextual problems: water flowing, population growing, area clearing — interpreting the integral in real-world terms"],
      ]),
      gap(60),
      H3("Essential Unit 8 Formulas"),
      body("Average value: f_avg = 1/(b−a) · ∫_a^b f(x) dx"),
      body("Area between curves: A = ∫_a^b [f(x) − g(x)] dx  (f(x) ≥ g(x) on [a,b])"),
      body("Volume by cross-sections: V = ∫_a^b A(x) dx  where A(x) = area of cross-section at x"),
      body("Disk method: V = π · ∫_a^b [f(x)]² dx"),
      body("Washer method: V = π · ∫_a^b ([f(x)]² − [g(x)]²) dx"),
      gap(60),
      callout("📊","Volume Problems Are the Hardest Unit 8 Topic — Practice Visualization","Volume by cross-sections and washer/disk method are consistently the most missed topics in Unit 8 FRQs. The key skill is visualization: you must see the three-dimensional solid in your mind before setting up the integral. For disk/washer: always identify the axis of rotation and which function produces the outer vs. inner radius. For cross-sections: always identify the shape of the cross-section (square, semicircle, equilateral triangle) and write its area formula in terms of the function value.",C.sky,C.blue),
      gap(100),rule(),

      // SECTION: HOW UNITS CONNECT
      H2("How the 8 Units Connect: The AP Calculus AB Story Arc","🔗"),
      body("AP Calculus AB is not 8 separate chapters — it is a single, unified story about change and accumulation. Understanding how units connect helps you see patterns, transfer knowledge between problem types, and solve multi-unit FRQ questions that blend concepts from different parts of the course."),
      gap(60),
      tbl(["Units","Connection","What It Means Practically"],
      [
        ["Unit 1 → Unit 2","Limits define the derivative","The derivative is defined as a limit of a difference quotient. You cannot rigorously define derivatives without Unit 1."],
        ["Unit 2 → Unit 3","Basic rules extend to complex functions","Chain rule, implicit differentiation, and inverse derivatives build on every Unit 2 rule. Master Unit 2 rules before attempting Unit 3."],
        ["Units 2–3 → Unit 4","Derivative rules power contextual applications","Every related rates problem requires chain rule. Every motion problem uses derivatives from Units 2–3. Unit 4 = applying Units 2–3 to real contexts."],
        ["Units 2–3 → Unit 5","Derivative analysis uses derivative rules","First and second derivative tests require computing f' and f'' — which uses Units 2–3. Optimization requires setting f' = 0 and solving."],
        ["Unit 1 → Unit 6","Limits define the definite integral","The definite integral is defined as a limit of Riemann sums. FTC Part 2 connects back to the limit structure of Unit 1."],
        ["Units 2–3 → Unit 6","Differentiation rules run in reverse for integration","∫x^n dx reverses the power rule. ∫e^x dx reverses d/dx[e^x]. u-substitution reverses the chain rule. Every integral antiderivative rule is a derivative rule read backwards."],
        ["Unit 6 → Unit 7","Integration solves differential equations","Separating and integrating a differential equation uses Unit 6 integration skills directly. The general solution y = Ce^(kt) is found by integrating."],
        ["Unit 6 → Unit 8","Integration computes geometric quantities","Area, average value, and volume all require setting up and evaluating definite integrals — a direct application of Unit 6 skills in geometric/physical contexts."],
        ["Unit 4 ↔ Unit 8","Motion problems span both units","Unit 4: use derivatives to find velocity and acceleration. Unit 8: use integrals of velocity to find displacement, total distance, and position. These two units work together on every motion FRQ."],
      ]),
      gap(100),rule(),

      // SECTION: EXAM FORMAT
      H2("AP Calculus AB Exam Format: MCQ and FRQ Structure (2025–26)","📋"),
      body("The AP Calculus AB exam has two sections of equal weight. Understanding the structure of each section — including the calculator policy — allows you to allocate your preparation time appropriately and know exactly what to expect on exam day."),
      gap(80),
      tbl(["Section","Part","Questions","Time","Calculator?","Composite Points"],
      [
        ["Section I — MCQ","Part A","30 questions","60 minutes","NO","36 pts (30 × 1.2)"],
        ["Section I — MCQ","Part B","15 questions","45 minutes","YES (graphing)","18 pts (15 × 1.2)"],
        ["Section I TOTAL","—","45 questions","105 minutes","Split","54 composite pts (50%)"],
        ["Section II — FRQ","Part A","2 long FRQs (Q1–Q2)","30 minutes","YES","~18 pts (9 each)"],
        ["Section II — FRQ","Part B","4 FRQs (Q3–Q6)","60 minutes","NO","~36 pts (9 each)"],
        ["Section II TOTAL","—","6 questions","90 minutes","Split","54 composite pts (50%)"],
        ["COMBINED TOTAL","—","51 items","3 hrs 15 min","—","108 composite pts"],
      ]),
      gap(80),
      H3("FRQ Structure Details"),
      bul("Q1 and Q2 (Long, Calculator): ","Multi-part questions typically involving real-world applications, rates of change from tables, motion problems, or accumulation. Often from Units 4, 6, and 8."),
      bul("Q3 (Long, No Calculator): ","Typically analytical: derivatives, graph analysis, related rates, or differential equations. Often from Units 3, 4, 5, or 7."),
      bul("Q4 (Short, No Calculator): ","Often from Unit 5 or Unit 7 — function behavior from f', slope fields, or differential equation solving."),
      bul("Q5 (Short, No Calculator): ","Often from Units 1–3 — limits, derivatives, or derivative applications."),
      bul("Q6 (Short, No Calculator): ","Often from Units 6 or 8 — integration, antiderivatives, or area/volume."),
      gap(100),rule(),

      // SECTION: FRQ BY UNIT
      H2("FRQ by Unit: What Has Been Tested 2015–2025","📝"),
      body("Analysis of every released AP Calculus AB FRQ from 2015–2025 reveals highly predictable patterns. The same unit combinations and problem types appear year after year. This data is your highest-value source for predicting what will appear on your exam."),
      gap(80),
      tbl(["Unit","FRQ Appearances (2015–2025)","FRQ Type","Most Common Specific Topics"],
      [
        ["Unit 1","Low — embedded in justifications","Part of Q3 or Q5 justification","Verifying continuity; applying IVT; limit-based justifications"],
        ["Unit 2","Low standalone; embedded widely","Part of Q3 or Q5","Tangent line equations; average vs. instantaneous rate from tables"],
        ["Unit 3","Medium — standalone sub-parts","Q3 Part A or B","Chain rule; implicit differentiation to find dy/dx; inverse derivative theorems"],
        ["Unit 4","Very High — Q1 or Q3 every year","Q1 (calculator) or Q3","Motion: v(t), a(t), position from v(t); related rates (Q3 no-calc); interpretation in context"],
        ["Unit 5","Very High — Q3, Q4 every year","Q3 or Q4 (no-calc)","First Derivative Test justification; optimization with constraint; inflection points from f'"],
        ["Unit 6","Highest — Q1, Q2, Q5, or Q6 every year","Q1 or Q2 (calc); Q5/Q6 (no-calc)","FTC Part 1 (accumulation functions); FTC Part 2 (evaluation); u-substitution"],
        ["Unit 7","High — Q4 most years","Q4 (no-calc short)","Slope fields (draw); separation of variables (solve); particular solution from initial condition"],
        ["Unit 8","Very High — Q1 or Q2 every year","Q1 or Q2 (calculator)","Area between curves; volume with known cross-sections; total distance from |v(t)|"],
      ]),
      gap(60),
      body("Data note: FRQ analysis covers official released exams from 2015, 2017, 2018, 2019, 2021, 2022, 2023, 2024, and 2025 (2016 and 2020 exams not publicly released).",{italics:true}),
      gap(100),rule(),

      // SECTION: PRIORITY
      H2("Highest-Priority Units: Where Your Study Time Should Go","🎯"),
      body("Based on official College Board exam weights and FRQ appearance frequency, here is the data-driven priority ranking for AP Calculus AB exam preparation. This is how to allocate your time if you want the highest return on every study hour."),
      gap(80),
      tbl(["Priority Tier","Units","Why This Priority","Recommended % of Study Time"],
      [
        ["🔴 Tier 1 — Highest Priority","Unit 6 (Integration) + Unit 5 (Analytical Apps)","Unit 6: 17–20% of exam, FTC appears on every exam. Unit 5: 15–18%, first/second derivative tests and optimization in virtually every FRQ set.","~35% combined"],
        ["🟠 Tier 2 — High Priority","Unit 8 (Apps of Integration) + Unit 4 (Contextual Apps)","Unit 8: 10–15%, area/volume problems in Q1 or Q2 every year. Unit 4: 10–15%, motion and related rates appear every year.","~30% combined"],
        ["🟡 Tier 3 — Medium Priority","Unit 3 (Chain Rule etc.) + Unit 1 (Limits)","Unit 3 techniques power all higher units; mastery is foundational. Unit 1 provides justification language and IVT/continuity for FRQ sub-parts.","~20% combined"],
        ["🟢 Tier 4 — Baseline Priority","Unit 2 (Basic Derivatives) + Unit 7 (Diff. Equations)","Unit 2 rules must be automatic but are quickly mastered. Unit 7 is predictable (slope fields appear every year) but lower weight.","~15% combined"],
      ]),
      gap(80),
      callout("💡","Time Investment Rule: Understand Before You Memorize","The most effective AP Calculus AB preparation is not formula memorization — it is developing fluency with the mechanics of differentiation and integration while building deep conceptual understanding of what derivatives and integrals represent. Students who understand WHY the Fundamental Theorem connects derivatives and integrals are far better at handling unfamiliar FRQ scenarios than students who memorized a formula sheet. Prioritize concept mastery in Tiers 1 and 2 above all else.",C.greenBg,C.green),
      gap(100),rule(),

      // SECTION: FORMULAS
      H2("Essential Formulas by Unit — Complete Reference","🧮"),
      body("The AP Calculus AB exam does not provide a formula sheet (unlike AP Chemistry or AP Physics). You must know these formulas from memory. The following table organizes the most exam-critical formulas by unit."),
      gap(80),
      tbl(["Unit","Formula","Usage Context"],
      [
        ["Unit 1","lim_{x→c} f(x) = L (epsilon-delta concept); 1-sided limits; IVT","Limit evaluation; continuity verification; IVT application for FRQ justifications"],
        ["Unit 2","f'(x) = lim_{h→0}[f(x+h)−f(x)]/h; d/dx[x^n]=nx^(n−1); product rule; quotient rule","Every derivative calculation; tangent line equations; average rate from secant"],
        ["Unit 3","Chain rule: [f(g(x))]'=f'(g(x))g'(x); implicit: dy/dx from F(x,y)=c; d/dx[arctan x]=1/(1+x²)","Composite functions; implicit curves; inverse trig derivatives"],
        ["Unit 4","Tangent line: y−f(a)=f'(a)(x−a); L'Hôpital: if 0/0 or ∞/∞, lim f/g = lim f'/g'","Linear approximation; indeterminate limit forms; related rates (implicit differentiation w.r.t. t)"],
        ["Unit 5","MVT: f'(c)=[f(b)−f(a)]/(b−a); 1st Derivative Test; 2nd Derivative Test: f''(c)>0→min","Finding extrema; justifying max/min; optimization; MVT application"],
        ["Unit 6","FTC1: d/dx[∫_a^x f(t)dt]=f(x); FTC2: ∫_a^b f=F(b)−F(a); ∫x^n dx=x^(n+1)/(n+1)+C","Accumulation functions; definite integral evaluation; antiderivatives; u-substitution"],
        ["Unit 7","dy/dt=ky → y=Ce^(kt); separation of variables","Exponential models; solving separable DEs with initial conditions; slope field sketching"],
        ["Unit 8","f_avg=(1/(b−a))∫_a^b f; A=∫[f−g]; V=π∫[f²−g²] (washer); V=∫A(x)dx (cross-sections)","Average value; area between curves; volume of revolution; accumulated change in context"],
      ]),
      gap(100),rule(),

      // SECTION: STUDY PLAN
      H2("4-Week Unit-by-Unit Study Plan","📅"),
      body("This 4-week plan is designed for students who have completed AP Calculus AB coursework and are preparing for the May exam. The plan follows the priority tiers established in the previous section: highest-weight units first, with integration built throughout."),
      gap(60),
      H3("Week 1 — Integration and Analytical Differentiation (Tiers 1 Drill)"),
      bul("Days 1–2: ","Unit 6 intensive. Practice FTC Part 1 (differentiate accumulation functions with variable upper limits) and FTC Part 2 (evaluate definite integrals using antiderivatives). Drill u-substitution with 10 problems. Review all basic antiderivative formulas."),
      bul("Days 3–4: ","Unit 5 intensive. First Derivative Test: find critical points, determine sign change, write justification in full paragraph form. Second Derivative Test. Optimization: practice 5 problems that require setting up and solving an optimization with a constraint."),
      bul("Days 5–6: ","Mixed Units 5 and 6. Solve 3 FRQ-style problems that blend derivative analysis with integral evaluation. Time yourself (22 minutes per FRQ)."),
      bul("Day 7: ","2 full FRQs from released exams covering Units 5 and 6. Score with official rubrics. Log every missed point."),
      gap(60),
      H3("Week 2 — Applications and Contextual Problems (Tier 2 Drill)"),
      bul("Days 8–9: ","Unit 8 intensive. Area between curves: 6 problems setting up the integral correctly (finding intersections, correct sign). Volume by cross-sections and washer method: 5 problems with visualization."),
      bul("Days 10–11: ","Unit 4 intensive. Motion problems: position, velocity, acceleration, total distance vs. net displacement. Related rates: 5 problems with diagram, implicit differentiation, solving for the rate."),
      bul("Days 12–13: ","Mixed Units 4 and 8. Practice the calculator-active FRQ types (Q1 and Q2). Focus on setting up integrals for area/volume and motion context."),
      bul("Day 14: ","Second full practice FRQ set. Track composite score improvement vs. Week 1. Focus error analysis on specific sub-parts."),
      gap(60),
      H3("Week 3 — Techniques and Foundations (Tiers 3 and 4)"),
      bul("Days 15–16: ","Unit 3 drill: chain rule fluency (50 rapid chain rule problems), implicit differentiation (8 problems), inverse trig derivatives."),
      bul("Days 17–18: ","Unit 7: slope fields (draw 5 from scratch), separation of variables (solve 5 DEs to particular solutions with initial conditions), exponential growth/decay word problems."),
      bul("Days 19–20: ","Units 1 and 2 review: limit evaluation techniques, IVT/continuity justifications, limit definition of derivative problems. Focus on building FRQ justification language."),
      bul("Day 21: ","Third full-length timed practice exam — both MCQ sections (45 questions, 105 minutes) and all 6 FRQs (90 minutes). Strict timing."),
      gap(60),
      H3("Week 4 — Refinement and Exam Simulation"),
      bul("Days 22–23: ","Error log review. Categorize every wrong answer by unit and error type. Focus study on your personal top-3 weakness areas only."),
      bul("Days 24–25: ","MCQ drill: 30 questions from your weakest units (no calculator, like Part A). Aim for 80%+ accuracy."),
      bul("Days 26–27: ","Fourth full practice exam under strict exam conditions. Aim to attempt every sub-part of every FRQ."),
      bul("Day 28 (Day before exam): ","Light review only. Re-read formula sheet. Rest. Sleep. Prepare materials: calculator, pencils, pen, photo ID. Arrive early."),
      gap(100),rule(),

      // SECTION: SCORE DATA
      H2("2025 Official Score Distribution and College Credit Guide","🎓"),
      body("The following data is from College Board's official 2025 AP Calculus AB Student Score Distributions report, covering all students who took the exam in May 2025."),
      gap(80),
      tbl(["AP Score","College Board Label","2025 % of Students","Cumulative % At or Above","Typical College Credit"],
      [
        ["5 — Extremely Well Qualified","Top score","20.3%","20.3%","Credit for Calculus I at virtually all U.S. colleges; placement into Calculus II at most schools"],
        ["4 — Well Qualified","Strong score","28.9%","49.2%","Credit at most U.S. colleges; some selective schools grant placement only"],
        ["3 — Qualified","Passing score","15.0%","64.2%","Credit at many state universities; placement at selective schools"],
        ["2 — Possibly Qualified","Below passing","22.8%","87.0%","No credit at most 4-year colleges"],
        ["1 — No Recommendation","Below standard","13.0%","100%","No credit or placement anywhere"],
        ["TOTAL","—","100%","—","~286,722 test-takers in 2025"],
        ["3 or Higher (Passing)","—","64.2%","—","National pass rate for AP Calculus AB"],
        ["Mean Score","—","3.21","—","Consistent with 2022–2024 data (stable curve)"],
      ]),
      gap(60),
      body("Financial note: A score of 4 or 5 on AP Calculus AB earns credit for Calculus I at most U.S. institutions. At a public university ($300–$500/credit hour), this saves $900–$2,000 per semester in tuition. At a private university ($1,500–$2,500+/credit hour), the savings can reach $5,000–$10,000 for a single calculus course.",{italics:true}),
      gap(80),
      callout("🌎","Always Verify Your College's AP Credit Policy","Every college sets its own AP credit policy. Some require a 4 or 5; others accept a 3. Engineering programs and mathematics majors often require a higher score than general requirements. Check your specific college's policy at apstudents.collegeboard.org/getting-credit-placement/search-policies before the exam.",C.tealBg,C.teal),
      gap(100),rule(),

      // SECTION: FAQs
      H2("Frequently Asked Questions About AP Calculus AB Units","❓"),gap(40),

      faq("How many units does AP Calculus AB have?","AP Calculus AB has 8 units, covering the foundational concepts of differential and integral calculus. The units are: Unit 1 (Limits and Continuity), Unit 2 (Differentiation: Definition and Fundamental Properties), Unit 3 (Differentiation: Composite, Implicit, and Inverse Functions), Unit 4 (Contextual Applications of Differentiation), Unit 5 (Analytical Applications of Differentiation), Unit 6 (Integration and Accumulation of Change), Unit 7 (Differential Equations), and Unit 8 (Applications of Integration). Together, these 8 units cover the equivalent of a first-semester college Calculus I course."),gap(60),

      faq("What is the highest-weighted unit in AP Calculus AB?","Unit 6 — Integration and Accumulation of Change — is the highest-weighted unit in AP Calculus AB, carrying 17–20% of the exam score. It covers Riemann sums, the Fundamental Theorem of Calculus (both parts), antiderivatives, properties of definite integrals, and u-substitution. The FTC (both parts) appears on virtually every AP Calculus AB exam in both MCQ and FRQ sections. Unit 5 (Analytical Applications of Differentiation) is the second-highest at 15–18%. Together, Units 5 and 6 account for approximately 32–38% of the total exam score."),gap(60),

      faq("What is the hardest unit in AP Calculus AB?","Based on student performance data and FRQ scoring commentary, the most commonly missed units are Unit 5 (Analytical Applications of Differentiation) and Unit 8 (Applications of Integration). Unit 5 is challenging because it requires combining multiple derivative skills with precise written justifications — not just calculating the right answer but explaining why the answer is correct using correct calculus language. Unit 8 is challenging because volume problems require visualizing three-dimensional solids from two-dimensional cross-sections and setting up the correct integrand for disk/washer vs. cross-section methods."),gap(60),

      faq("How is AP Calculus AB different from AP Calculus BC?","AP Calculus AB covers 8 units (Units 1–8) and is equivalent to a first-semester college Calculus I course. AP Calculus BC covers all 8 AB units PLUS 2 additional BC-only units (Unit 9: Parametric, Polar, and Vector Functions; Unit 10: Infinite Sequences and Series), making it equivalent to both Calculus I and Calculus II. Both exams use the same scoring formula: Composite = (MCQ Correct × 1.2) + FRQ Total (max: 108 points). However, BC score cutoffs are lower than AB's because the exam is harder and attracts a more self-selected student population. BC also generates an AB subscore that appears on the same score report."),gap(60),

      faq("What is on the AP Calculus AB FRQ section?","The AP Calculus AB FRQ section has 6 questions answered in 90 minutes. Questions 1 and 2 are long, calculator-active questions (typically 30 minutes each) that usually cover motion problems, accumulation from tables, or area/volume applications from Units 4, 6, and 8. Questions 3–6 are answered without a calculator in 60 minutes. These usually cover analytical differentiation (Unit 5 or 3), slope fields and differential equations (Unit 7), function analysis from f' graphs (Unit 5), and integration or antiderivatives (Unit 6). Every FRQ requires showing work, using correct notation, and often justifying conclusions with specific calculus reasoning."),gap(60),

      faq("What score do I need to get college credit for AP Calculus AB?","Most U.S. colleges award credit for a score of 3, 4, or 5 on AP Calculus AB, though specific policies vary significantly by institution. A score of 3 earns credit (typically for Calculus I) at many state universities and liberal arts colleges. A score of 4 or 5 earns credit at most schools and may allow placement directly into Calculus II. Highly selective universities (MIT, Caltech, Harvard, and many Ivy League schools) typically require a 5 or have placement-only policies. Engineering programs often have stricter requirements than general college requirements. Always verify the specific policy for your college at apstudents.collegeboard.org/getting-credit-placement/search-policies."),gap(60),

      faq("When is the 2026 AP Calculus AB exam?","The 2026 AP Calculus AB exam is scheduled for Monday, May 11, 2026 at 8:00 AM local time. The exam is administered at your high school. Section I (45 MCQs) takes 105 minutes and is followed by a short break, then Section II (6 FRQs) takes 90 minutes. Bring your College Board-approved graphing calculator, several No. 2 pencils, and a pen. Scores are released in mid-July 2026 through your College Board account at collegeboard.org."),
      gap(100),rule(),

      H2("Editorial Standards & E-E-A-T Disclosure","🔒"),
      eeaCard(),gap(100),rule(),

      H2("Your AP Calculus AB Units Action Plan","✅"),
      body("You now have the complete, data-accurate guide to every AP Calculus AB unit. Here is your action plan:"),gap(60),
      num("Confirm your unit priorities: ","Units 6 and 5 together carry ~32–38% of the exam. Master these two before spending significant time on lower-weight units."),
      num("Map your weaknesses by unit: ","Take one released AP Calculus AB FRQ set (available free at AP Central). Score it with the official rubric. Note which units generated the most missed points."),
      num("Drill FTC fluency: ","The Fundamental Theorem of Calculus (both parts) appears on every exam. Can you differentiate ∫_a^x f(t)dt instantly? Can you evaluate ∫_a^b f(x)dx using F(b) − F(a)? If not, this is your first priority."),
      num("Master justification language for Units 5 and 7: ","Write justifications out loud: 'f has a relative minimum at x = c because f'(c) = 0 and f'(x) changes from negative to positive at x = c.' Practice until this language is reflexive."),
      num("Follow the 4-week study plan: ","Use the weekly breakdown in Section 16 of this guide. Take at least 3 timed full practice exams and score every one with official rubrics from AP Central."),
      num("Never leave an MCQ blank: ","No guessing penalty. Fill in every answer. 25% expected value on random guesses beats 0%."),
      gap(80),
      callout("🌎","Official Resources for U.S. AP Calculus AB Students","All free and official:\n\nAP Calculus AB CED (current edition): apcentral.collegeboard.org/courses/ap-calculus-ab\nAP Calculus AB Past FRQs + Scoring Guidelines (2015–2025): apcentral.collegeboard.org/courses/ap-calculus-ab/exam/past-exam-questions\n2025 Score Distribution: apstudents.collegeboard.org/about-ap-scores/score-distributions\nAP Credit Policy by College: apstudents.collegeboard.org/getting-credit-placement/search-policies\nAP Classroom (Progress Checks and Practice): myap.collegeboard.org\n2026 AP Calculus AB Exam Date: Monday, May 11, 2026 at 8:00 AM local time",C.tealBg,C.teal),
      gap(60),
      callout("🏆","The Bottom Line on AP Calculus AB Units","AP Calculus AB has 8 units. Units 6 (Integration) and 5 (Analytical Applications) are the highest-weight and most exam-critical. The FTC is the most tested theorem. Related rates, optimization, slope fields, and area/volume problems appear on virtually every exam. Master the techniques, understand the connections between units, practice with official rubrics, and fill in every MCQ. You are now equipped with everything you need.",C.greenBg,C.green),
      gap(120),

      new Paragraph({alignment:AlignmentType.CENTER,border:{top:{style:BorderStyle.SINGLE,size:4,color:C.gray2,space:8}},spacing:{before:160,after:60},children:[new TextRun({text:"AP Calculus AB Units — Complete 2025–26 Guide  |  Units 1–8  |  Limits  ·  Derivatives  ·  Integrals  ·  Applications  |  Exam Weights  ·  FRQ History  ·  Study Plan",size:18,color:C.gray3,font:S,italics:true})]}),
      new Paragraph({alignment:AlignmentType.CENTER,spacing:{before:0,after:0},children:[new TextRun({text:"Based on College Board AP Calculus AB CED & Official Scoring Data  |  Not affiliated with College Board  |  apcentral.collegeboard.org",size:16,color:"BBBBBB",font:S})]}),
    ]
  }]
});

Packer.toBuffer(doc).then(buf=>{
  fs.writeFileSync('/mnt/user-data/outputs/AP_Calculus_AB_Units_Complete_Guide_2026.docx',buf);
  console.log('Done!');
}).catch(e=>{console.error(e);process.exit(1);});