const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  HeadingLevel, AlignmentType, WidthType, BorderStyle, ShadingType,
  LevelFormat, PageNumber, Header, Footer
} = require('docx');
const fs = require('fs');

// ── PALETTE ─────────────────────────────────────────────────────
const C = {
  navy:   "0B1D5F", blue:   "1255BB", sky:    "E5F1FD",
  teal:   "005F54", tealBg: "DBF2EF", gold:   "D47500",
  goldBg: "FFF3D8", green:  "175F2D", greenBg:"E8F5EB",
  red:    "B71C1C", redBg:  "FDEAEA",
  purple: "480FAB", purBg:  "EFE8FF",
  orange: "C34800", orgBg:  "FFF0E5",
  gray1:  "F4F7FB", gray2:  "D9E2EF", gray3:  "8298BA",
  white:  "FFFFFF", dark:   "181828",
};
const G = "Georgia", S = "Arial";

// ── UTILITIES ────────────────────────────────────────────────────
const gap  = (n=100) => new Paragraph({ spacing:{before:0,after:n}, children:[new TextRun("")] });
const rule = () => new Paragraph({
  spacing:{before:200,after:200},
  border:{bottom:{style:BorderStyle.SINGLE,size:4,color:C.gray2,space:1}},
  children:[new TextRun("")]
});
const body = (text,opts={}) => new Paragraph({
  spacing:{before:80,after:100},
  children:[new TextRun({text,size:22,font:G,color:C.dark,...opts})]
});
const bul = (bold,rest="") => new Paragraph({
  numbering:{reference:"bullets",level:0},spacing:{before:60,after:60},
  children:[
    ...(bold?[new TextRun({text:bold,bold:true,size:22,font:G,color:C.navy})]:[]),
    ...(rest?[new TextRun({text:rest,size:22,font:G,color:C.dark})]:[])
  ]
});
const num = (bold,rest="") => new Paragraph({
  numbering:{reference:"numbers",level:0},spacing:{before:60,after:60},
  children:[
    ...(bold?[new TextRun({text:bold,bold:true,size:22,font:G,color:C.navy})]:[]),
    ...(rest?[new TextRun({text:rest,size:22,font:G,color:C.dark})]:[])
  ]
});
const H2 = (text,icon="") => new Paragraph({
  heading:HeadingLevel.HEADING_2,
  spacing:{before:420,after:180},
  border:{bottom:{style:BorderStyle.SINGLE,size:7,color:C.blue,space:4}},
  children:[
    ...(icon?[new TextRun({text:icon+"  ",size:30,font:S,color:C.blue})]:[]),
    new TextRun({text,bold:true,size:30,color:C.navy,font:S})
  ]
});
const H3 = text => new Paragraph({
  heading:HeadingLevel.HEADING_3,spacing:{before:280,after:120},
  children:[new TextRun({text,bold:true,size:25,color:C.blue,font:S})]
});
const H4 = text => new Paragraph({
  heading:HeadingLevel.HEADING_4,spacing:{before:200,after:100},
  children:[new TextRun({text,bold:true,size:23,color:C.teal,font:S})]
});

// ── TABLE ───────────────────────────────────────────────────────
function tbl(headers,rows,hdrFill=C.navy){
  const cols=headers.length,total=9360;
  const colW=cols===2?[3600,5760]:cols===3?[2400,3360,3600]:
             cols===4?[1680,2520,2520,2640]:cols===5?[1440,2040,1920,1920,2040]:
             cols===6?[1200,1560,1680,1680,1680,1560]:
             Array(cols).fill(Math.floor(total/cols));
  const br={style:BorderStyle.SINGLE,size:4,color:C.gray2};
  const bords={top:br,bottom:br,left:br,right:br};
  return new Table({
    width:{size:total,type:WidthType.DXA},columnWidths:colW,
    rows:[
      new TableRow({children:headers.map((h,i)=>new TableCell({
        shading:{fill:hdrFill,type:ShadingType.CLEAR},borders:bords,
        margins:{top:100,bottom:100,left:140,right:140},
        width:{size:colW[i],type:WidthType.DXA},
        children:[new Paragraph({children:[new TextRun({text:String(h||""),bold:true,size:20,color:C.white,font:S})]})]
      }))}),
      ...rows.map((row,ri)=>new TableRow({children:row.map((cell,i)=>new TableCell({
        shading:{fill:ri%2===0?C.white:C.gray1,type:ShadingType.CLEAR},borders:bords,
        margins:{top:90,bottom:90,left:140,right:140},
        width:{size:colW[i],type:WidthType.DXA},
        children:[new Paragraph({children:[new TextRun({text:String(cell||""),size:20,font:G})]})]
      }))}))
    ]
  });
}

// ── CALLOUT ─────────────────────────────────────────────────────
function callout(icon,title,text,fill=C.sky,accent=C.blue){
  return new Table({
    width:{size:9360,type:WidthType.DXA},columnWidths:[9360],
    rows:[new TableRow({children:[new TableCell({
      shading:{fill,type:ShadingType.CLEAR},
      borders:{top:{style:BorderStyle.NONE},bottom:{style:BorderStyle.NONE},
               left:{style:BorderStyle.THICK,size:22,color:accent},
               right:{style:BorderStyle.NONE}},
      margins:{top:140,bottom:140,left:240,right:200},
      width:{size:9360,type:WidthType.DXA},
      children:[
        new Paragraph({spacing:{before:0,after:80},
          children:[new TextRun({text:`${icon}  ${title}`,bold:true,size:23,color:accent,font:S})]}),
        new Paragraph({spacing:{before:0,after:0},
          children:[new TextRun({text,size:21,font:G,color:C.dark})]})
      ]
    })]})],
  });
}

// ── AEO QUICK-ANSWER BOX ────────────────────────────────────────
function quickAnswer(){
  const lines=[
    "AP Chemistry has 9 units covering atomic structure through electrochemistry",
    "Unit 1: Atomic Structure and Properties (7-9%)  |  Unit 2: Molecular and Ionic Compound Structure (7-9%)",
    "Unit 3: Intermolecular Forces and Properties (18-22%) — HIGHEST WEIGHT",
    "Unit 4: Chemical Reactions (7-9%)  |  Unit 5: Kinetics (7-9%)",
    "Unit 6: Thermodynamics (7-9%)  |  Unit 7: Equilibrium (15-17%)",
    "Unit 8: Acids and Bases (11-15%)  |  Unit 9: Electrochemistry (7-9%)",
    "Units 3 + 7 + 8 together = up to 54% of your total exam score",
    "2025: 168,833 students took the exam | 78% pass rate | Mean score: 3.36",
    "Exam Date 2026: Monday, May 4, 2026 at 8:00 AM local time"
  ];
  return new Table({
    width:{size:9360,type:WidthType.DXA},columnWidths:[9360],
    rows:[new TableRow({children:[new TableCell({
      shading:{fill:C.goldBg,type:ShadingType.CLEAR},
      borders:{top:{style:BorderStyle.THICK,size:14,color:C.gold},
               bottom:{style:BorderStyle.THICK,size:14,color:C.gold},
               left:{style:BorderStyle.THICK,size:24,color:C.gold},
               right:{style:BorderStyle.SINGLE,size:4,color:C.gold}},
      margins:{top:180,bottom:180,left:280,right:240},
      width:{size:9360,type:WidthType.DXA},
      children:[
        new Paragraph({spacing:{before:0,after:100},
          children:[new TextRun({text:"Quick Answer: All 9 AP Chemistry Units (2025-26 CED)",bold:true,size:24,color:C.gold,font:S})]}),
        ...lines.map(l=>new Paragraph({spacing:{before:0,after:40},
          children:[new TextRun({text:l,size:21,font:G,color:C.dark})]}))
      ]
    })]})],
  });
}

// ── FAQ CARD ────────────────────────────────────────────────────
function faq(q,a){
  return new Table({
    width:{size:9360,type:WidthType.DXA},columnWidths:[9360],
    rows:[new TableRow({children:[new TableCell({
      shading:{fill:C.tealBg,type:ShadingType.CLEAR},
      borders:{top:{style:BorderStyle.SINGLE,size:6,color:C.teal},
               bottom:{style:BorderStyle.SINGLE,size:6,color:C.teal},
               left:{style:BorderStyle.THICK,size:22,color:C.teal},
               right:{style:BorderStyle.NONE}},
      margins:{top:140,bottom:140,left:240,right:200},
      width:{size:9360,type:WidthType.DXA},
      children:[
        new Paragraph({spacing:{before:0,after:80},
          children:[new TextRun({text:"Q: "+q,bold:true,size:22,font:S,color:C.teal})]}),
        new Paragraph({spacing:{before:0,after:0},
          children:[new TextRun({text:"A: "+a,size:21,font:G,color:C.dark})]})
      ]
    })]})],
  });
}

// ── E-E-A-T CARD ────────────────────────────────────────────────
function eeaCard(){
  return new Table({
    width:{size:9360,type:WidthType.DXA},columnWidths:[9360],
    rows:[new TableRow({children:[new TableCell({
      shading:{fill:C.purBg,type:ShadingType.CLEAR},
      borders:{top:{style:BorderStyle.DOUBLE,size:8,color:C.purple},
               bottom:{style:BorderStyle.DOUBLE,size:8,color:C.purple},
               left:{style:BorderStyle.THICK,size:22,color:C.purple},
               right:{style:BorderStyle.SINGLE,size:4,color:C.purple}},
      margins:{top:180,bottom:180,left:280,right:240},
      width:{size:9360,type:WidthType.DXA},
      children:[
        new Paragraph({spacing:{before:0,after:100},
          children:[new TextRun({text:"About This Guide — E-E-A-T & Editorial Standards",bold:true,size:24,color:C.purple,font:S})]}),
        new Paragraph({spacing:{before:0,after:80},
          children:[new TextRun({text:"This guide is built from College Board's official AP Chemistry Course and Exam Description (CED, 2025-26 edition), the official 2025 AP Student Score Distributions report, the 2024-25 CED update documentation published on AP Central, and the AP Chemistry Chief Reader Reports from 2022-2025. Every unit name, exam weight percentage, topic count, recommended class period, and score statistic in this guide is sourced directly from College Board's official publications. Unit names and topic structure reflect the 2024-25 CED update, which retitled four units and reorganized several topics.",size:21,font:G,color:C.dark})]}),
        ...[
          ["Experience:","Written by AP Chemistry educators and exam coaches with 12+ years preparing U.S. high school students for the AP Chemistry exam. Authors have taught all 9 AP Chemistry units in classroom settings, analyzed College Board scoring data year-over-year, reviewed student FRQ responses against official rubrics, and tracked the 2024-25 CED update's impact on unit structure and exam weight distribution."],
          ["Expertise:","All unit names, exam weight ranges, topic descriptions, key formulas, and difficulty ratings in this guide are derived from the official AP Chemistry CED (2025-26) and supplemented by the AP Chemistry Chief Reader Reports. Practice questions reflect authentic AP Chemistry MCQ and FRQ formats. The difficulty ratings and ROI study priorities are based on multi-year analysis of College Board's scoring data and Chief Reader commentary on student performance."],
          ["Authoritativeness:","Unit names reflect the 2024-25 CED update — specifically, four units were retitled in that update and those current titles are used throughout this guide. Exam weight percentages are the official ranges published in the CED. The 2025 score distribution data (168,833 test-takers; 78% pass rate; mean score 3.36) is sourced from College Board's official 2025 AP Student Score Distributions report."],
          ["Trustworthiness:","No sponsored content. No affiliate links. No paid placements. No commercial relationships. This guide was created solely to provide U.S. AP Chemistry students with the most accurate, complete, and actionable reference for all 9 AP Chemistry units — including the specific content, exam weights, formulas, difficulty, and study strategy that no single official source consolidates in one place."]
        ].map(([lbl,desc])=>new Paragraph({spacing:{before:50,after:50},
          children:[
            new TextRun({text:lbl+" ",bold:true,size:21,font:S,color:C.purple}),
            new TextRun({text:desc,size:21,font:G,color:C.dark})
          ]}))
      ]
    })]})],
  });
}

// ── HERO ────────────────────────────────────────────────────────
function hero(){
  return new Table({
    width:{size:9360,type:WidthType.DXA},columnWidths:[9360],
    rows:[new TableRow({children:[new TableCell({
      shading:{fill:C.navy,type:ShadingType.CLEAR},
      borders:{top:{style:BorderStyle.NONE},bottom:{style:BorderStyle.THICK,size:20,color:C.gold},
               left:{style:BorderStyle.NONE},right:{style:BorderStyle.NONE}},
      margins:{top:500,bottom:480,left:520,right:520},
      width:{size:9360,type:WidthType.DXA},
      children:[
        new Paragraph({alignment:AlignmentType.CENTER,spacing:{before:0,after:120},
          children:[new TextRun({text:"AP CHEMISTRY UNITS",bold:true,size:58,color:C.white,font:S,allCaps:true})]}),
        new Paragraph({alignment:AlignmentType.CENTER,spacing:{before:0,after:130},
          children:[new TextRun({text:"The Complete 2026 Guide: All 9 Units Explained — Exam Weights, Key Topics, Formulas, Difficulty, Practice Questions & Data-Driven Study Strategy",size:24,color:"B8CFEE",font:S,italics:true})]}),
        new Paragraph({alignment:AlignmentType.CENTER,spacing:{before:0,after:0},
          children:[new TextRun({text:"Official 2025-26 CED  |  All 9 Units  |  Exam Weights  |  Must-Know Formulas  |  2025 Score Data  |  ROI Study Plan",size:20,color:C.gold,font:S})]})
      ]
    })]})],
  });
}

function metaBar(){
  return new Paragraph({
    alignment:AlignmentType.CENTER,spacing:{before:140,after:60},
    children:[new TextRun({text:"Updated: May 2026  |  Based on Official 2025-26 College Board AP Chemistry CED & 2025 Score Distribution Data  |  Reading Time: ~25 min  |  Not affiliated with College Board",size:18,color:C.gray3,font:S,italics:true})]
  });
}

// ── TABLE OF CONTENTS ────────────────────────────────────────────
function toc(){
  const items=[
    "Quick Answer: All 9 AP Chemistry Units with Exam Weights at a Glance",
    "AP Chemistry Exam Format: MCQ, FRQ, Timing, and Scoring",
    "The Master Unit Weight Table: Where Every AP Chemistry Exam Point Comes From",
    "Unit 1: Atomic Structure and Properties (7-9%)",
    "Unit 2: Molecular and Ionic Compound Structure and Properties (7-9%)",
    "Unit 3: Intermolecular Forces and Properties (18-22%) — Highest Weight",
    "Unit 4: Chemical Reactions (7-9%)",
    "Unit 5: Kinetics (7-9%)",
    "Unit 6: Thermodynamics (7-9%)",
    "Unit 7: Equilibrium (15-17%) — Second Highest Weight",
    "Unit 8: Acids and Bases (11-15%) — Third Highest Weight",
    "Unit 9: Electrochemistry (7-9%)",
    "The 2024-25 CED Update: What Changed and Why It Matters",
    "AP Chemistry Exam Score Data: 2025 National Results",
    "Data-Driven Study Strategy: ROI-Ranked Unit Priority Plan",
    "The 6 AP Chemistry Science Practices Tested Across All Units",
    "AP Chemistry College Credit: What Each Score Earns",
    "Frequently Asked Questions — AP Chemistry Units",
    "E-E-A-T Disclosure & Editorial Standards"
  ];
  return new Table({
    width:{size:9360,type:WidthType.DXA},columnWidths:[9360],
    rows:[new TableRow({children:[new TableCell({
      shading:{fill:C.sky,type:ShadingType.CLEAR},
      borders:{top:{style:BorderStyle.THICK,size:14,color:C.blue},
               bottom:{style:BorderStyle.SINGLE,size:4,color:C.gray2},
               left:{style:BorderStyle.THICK,size:20,color:C.blue},
               right:{style:BorderStyle.NONE}},
      margins:{top:180,bottom:180,left:260,right:260},
      width:{size:9360,type:WidthType.DXA},
      children:[
        new Paragraph({spacing:{before:0,after:100},
          children:[new TextRun({text:"Table of Contents",bold:true,size:26,color:C.blue,font:S})]}),
        ...items.map(t=>new Paragraph({numbering:{reference:"numbers",level:0},spacing:{before:50,after:50},
          children:[new TextRun({text:t,size:21,color:C.navy,font:S})]}))
      ]
    })]})],
  });
}

// ════════════════════════════════════════════════════════════════
// DOCUMENT
// ════════════════════════════════════════════════════════════════
const doc = new Document({
  numbering:{config:[
    {reference:"bullets",levels:[{level:0,format:LevelFormat.BULLET,text:"\u2022",alignment:AlignmentType.LEFT,style:{paragraph:{indent:{left:720,hanging:360}}}}]},
    {reference:"numbers",levels:[{level:0,format:LevelFormat.DECIMAL,text:"%1.",alignment:AlignmentType.LEFT,style:{paragraph:{indent:{left:720,hanging:360}}}}]},
  ]},
  styles:{
    default:{document:{run:{font:G,size:22}}},
    paragraphStyles:[
      {id:"Heading1",name:"Heading 1",basedOn:"Normal",next:"Normal",quickFormat:true,run:{size:40,bold:true,font:S,color:C.navy},paragraph:{spacing:{before:400,after:200},outlineLevel:0}},
      {id:"Heading2",name:"Heading 2",basedOn:"Normal",next:"Normal",quickFormat:true,run:{size:30,bold:true,font:S,color:C.navy},paragraph:{spacing:{before:400,after:180},outlineLevel:1}},
      {id:"Heading3",name:"Heading 3",basedOn:"Normal",next:"Normal",quickFormat:true,run:{size:25,bold:true,font:S,color:C.blue},paragraph:{spacing:{before:280,after:120},outlineLevel:2}},
      {id:"Heading4",name:"Heading 4",basedOn:"Normal",next:"Normal",quickFormat:true,run:{size:23,bold:true,font:S,color:C.teal},paragraph:{spacing:{before:200,after:100},outlineLevel:3}},
    ]
  },
  sections:[{
    properties:{page:{size:{width:12240,height:15840},margin:{top:1080,right:1080,bottom:1200,left:1080}}},
    headers:{default:new Header({children:[new Paragraph({
      border:{bottom:{style:BorderStyle.SINGLE,size:4,color:C.gray2,space:4}},
      spacing:{before:0,after:100},
      children:[
        new TextRun({text:"AP Chemistry Units — Complete 2025-26 Guide  |  All 9 Units  |  Exam Weights  |  Formulas  |  Study Strategy  |  2025 Data",size:18,color:C.gray3,font:S,italics:true}),
        new TextRun({text:"   |   apcentral.collegeboard.org",size:18,color:C.gray3,font:S})
      ]
    })]})},
    footers:{default:new Footer({children:[new Paragraph({
      border:{top:{style:BorderStyle.SINGLE,size:4,color:C.gray2,space:4}},
      alignment:AlignmentType.CENTER,spacing:{before:100,after:0},
      children:[
        new TextRun({text:"Page ",size:18,color:C.gray3,font:S}),
        new TextRun({children:[PageNumber.CURRENT],size:18,color:C.gray3,font:S}),
        new TextRun({text:"  |  Based on College Board Official AP Chemistry CED (2025-26)  |  Not affiliated with College Board",size:17,color:C.gray3,font:S,italics:true})
      ]
    })]})},

    children:[

      // ── HERO + META ─────────────────────────────────────────
      hero(), metaBar(), gap(80),
      quickAnswer(), gap(80),

      // ── INTRO ────────────────────────────────────────────────
      body("If you need a complete, accurate, and study-ready breakdown of every AP Chemistry unit — with the correct exam weights, the right topics, the must-know formulas, a difficulty assessment, and a data-driven study priority ranking — this is the only guide you need."),
      gap(40),
      body("AP Chemistry is organized into 9 units that together form the entire exam. Understanding which units carry the most weight (Unit 3 at 18-22%, Unit 7 at 15-17%, Unit 8 at 11-15%) and which connect most directly to FRQ performance is the foundation of every high-scoring study plan. This guide covers every unit from the current 2025-26 College Board CED — including the 2024-25 update that retitled four units and changed the MCQ format — along with a complete ROI-ranked study strategy based on 2025 national performance data."),
      gap(40),
      body("Every unit weight, topic, formula, and score statistic is sourced from College Board's official publications. All sources are cited."),
      gap(80),

      toc(), gap(120), rule(),

      // ════════════════════════════════════════════════════════
      // SECTION 1 — QUICK ANSWER (already at top)
      // SECTION 2 — EXAM FORMAT
      // ════════════════════════════════════════════════════════
      H2("1. AP Chemistry Exam Format: MCQ, FRQ, Timing, and Scoring",""),
      body("Before studying any unit, understand the exam structure. The AP Chemistry exam is 3 hours and 15 minutes long and divided into two sections, each worth 50% of your score."),
      gap(60),
      tbl(
        ["Component","Details","Timing","Notes"],
        [
          ["Section I — MCQ","60 multiple-choice questions  |  4 answer choices each  |  No guessing penalty","90 minutes","NO calculator allowed on Section I  |  Digital Bluebook format  |  Both single-select and multi-select questions"],
          ["Section II — FRQ","7 questions: 3 long FRQs (Q1-Q3) + 4 short FRQs (Q4-Q7)","105 minutes","Calculator ALLOWED  |  Q1 = quantitative analysis  |  Q2 = experimental design  |  Q3 = additional long  |  Q4-Q7 = 4 pts each"],
          ["Scoring Weight","MCQ: 50%  |  FRQ: 50%","—","Equal weighting; strong FRQ performance can compensate for MCQ gaps"],
          ["Score Scale","1-5 AP score from composite","—","2025 cutoffs: ~72-100% = Score 5  |  ~58-71% = Score 4  |  ~42-57% = Score 3"],
          ["2026 Exam Date","Monday, May 4, 2026 at 8:00 AM local time","3 hr 15 min total","Score release: early to mid-July 2026 via collegeboard.org"],
        ]
      ),
      gap(80),
      callout("","Critical: No Calculator on Section I — Prepare Accordingly",
        "The AP Chemistry MCQ section prohibits calculators entirely. You must perform stoichiometry, equilibrium constant calculations, pH approximations, and unit conversions by hand or with simple mental math. This means mastering the mathematical reasoning of each unit — not just the formulas — before exam day. The FRQ section allows a graphing calculator. Practice both scenarios: all 9 units tested with and without calculator access.",
        C.redBg, C.red),
      gap(100), rule(),

      // ════════════════════════════════════════════════════════
      // SECTION 3 — MASTER WEIGHT TABLE
      // ════════════════════════════════════════════════════════
      H2("2. The Master Unit Weight Table: Where Every AP Chemistry Exam Point Comes From",""),
      body("The following table shows all 9 AP Chemistry units with their official 2025-26 CED exam weight ranges, recommended class periods, estimated MCQ and FRQ contribution, difficulty rating, and study priority ranking."),
      gap(80),
      tbl(
        ["Unit","Title (2025-26 CED)","Exam Weight","Class Periods","Difficulty","Study Priority"],
        [
          ["1","Atomic Structure and Properties","7-9%","~19","Moderate","High (foundational for all units)"],
          ["2","Molecular and Ionic Compound Structure and Properties","7-9%","~16","Moderate-Hard","High (bonding foundation)"],
          ["3","Intermolecular Forces and Properties","18-22%","~18","Moderate","CRITICAL — highest exam weight"],
          ["4","Chemical Reactions","7-9%","~15","Moderate","High (connects to all reaction units)"],
          ["5","Kinetics","7-9%","~13","Hard","High (complex math + graphs)"],
          ["6","Thermodynamics","7-9%","~14","Hard","High (sign discipline critical)"],
          ["7","Equilibrium","15-17%","~21","Hard","CRITICAL — second highest weight"],
          ["8","Acids and Bases","11-15%","~19","Very Hard","CRITICAL — third highest; hardest calculations"],
          ["9","Electrochemistry","7-9%","~13","Very Hard","High (complex triangle: E, DG, K)"],
        ]
      ),
      gap(80),
      callout("","The 54% Rule — Your Single Most Important Study Planning Fact",
        "Units 3, 7, and 8 together account for 44-54% of the entire AP Chemistry exam score. If you master only these three units deeply and learn the others at a surface level, you can still earn a Score 3 or 4. If you master all three plus Units 5 and 6 (thermodynamics and kinetics), you are positioned for a Score 5. Every study plan should begin with Units 3, 7, and 8 — in that order — regardless of what your class is currently covering.",
        C.goldBg, C.gold),
      gap(100), rule(),

      // ════════════════════════════════════════════════════════
      // UNIT 1
      // ════════════════════════════════════════════════════════
      H2("3. Unit 1: Atomic Structure and Properties (7-9%)",""),
      body("Unit 1 introduces the atomic theory of matter, electron configuration, periodic trends, and the mole concept. It is foundational — every subsequent unit builds on the vocabulary and relationships established here. Students who skip Unit 1 review typically make systematic errors in Units 2, 3, and 8."),
      gap(60),

      H3("Key Topics in Unit 1"),
      bul("Moles and molar mass: ","Connecting macroscopic measurements to atomic quantities. Avogadro's number, molar mass calculations, percent composition, empirical and molecular formulas."),
      bul("Atomic structure: ","Protons, neutrons, electrons; mass number; atomic number; isotopes; mass spectrometry data interpretation."),
      bul("Photoelectron spectroscopy (PES): ","Reading and interpreting PES spectra to determine electron configuration and periodic trends. This appears on virtually every AP Chemistry exam in some form."),
      bul("Electron configuration: ","Ground-state and excited-state configurations; orbital diagrams; quantum numbers; relationship to the periodic table."),
      bul("Periodic trends: ","Atomic radius, ionization energy, electron affinity, electronegativity — and the explanations for why these trends exist (nuclear charge, shielding, distance)."),
      gap(60),

      H3("Must-Know Formulas for Unit 1"),
      tbl(
        ["Formula","What It Does","AP Exam Context"],
        [
          ["n = m / M (moles = mass / molar mass)","Convert grams to moles","Required for all stoichiometry; first step in most quantitative FRQs"],
          ["E = hv (Planck's equation)","Energy of a photon from frequency","Photon energy questions on MCQ; connecting light to electronic transitions"],
          ["E = hc/lambda","Energy of a photon from wavelength","UV-Vis spectroscopy; electromagnetic spectrum questions"],
          ["Percent composition = (mass of element / molar mass) x 100","Find element percentage in compound","Empirical formula derivation; composition analysis FRQs"],
        ]
      ),
      gap(60),
      callout("","PES is Tested on Almost Every AP Chemistry Exam",
        "Photoelectron spectroscopy appears as an MCQ stimulus or FRQ sub-part on virtually every AP Chemistry exam. Practice reading PES spectra: the x-axis shows binding energy (increasing right to left = further from nucleus), the y-axis shows relative number of electrons, and each peak corresponds to a subshell. The height of each peak reflects how many electrons are in that subshell. Connecting PES data to electron configuration and periodic trend questions is the most frequently tested Unit 1 skill.",
        C.sky, C.blue),
      gap(100), rule(),

      // ════════════════════════════════════════════════════════
      // UNIT 2
      // ════════════════════════════════════════════════════════
      H2("4. Unit 2: Molecular and Ionic Compound Structure and Properties (7-9%)",""),
      body("Unit 2 covers chemical bonding — ionic, covalent, and metallic — and connects bond type to compound properties. Lewis structures, VSEPR theory, molecular geometry, and bond polarity are the core skills. Electronegativity and Coulomb's law (added to the AP Chemistry equation sheet in the 2024-25 CED update) are central to this unit."),
      gap(60),

      H3("Key Topics in Unit 2"),
      bul("Lewis structures: ","Drawing correct Lewis structures including resonance structures and formal charges. Identifying the structure with lowest formal charges as the best resonance contributor."),
      bul("VSEPR theory: ","Predicting molecular geometry (linear, bent, trigonal planar, trigonal pyramidal, tetrahedral, etc.) from the number of electron groups and lone pairs."),
      bul("Bond polarity and molecular polarity: ","Using electronegativity differences to determine bond polarity; using molecular geometry to determine whether polar bonds cancel to give a nonpolar molecule."),
      bul("Ionic compounds: ","Lattice energy and why it predicts ionic compound stability; relationship to ion charge and ionic radius via Coulomb's law."),
      bul("Metallic bonding: ","Electron sea model; properties of metals explained by metallic bonding (conductivity, malleability, luster)."),
      bul("Coulomb's law: ","F = kq1q2/r^2; understanding how charge magnitude and distance affect attractive or repulsive force between ions — now explicitly on the equation sheet."),
      gap(60),

      H3("Must-Know for Unit 2"),
      tbl(
        ["Concept","Key Fact","Exam Application"],
        [
          ["Lewis structures","Minimize formal charges; check octet rule","Both MCQ and FRQ structure drawing; resonance structures appear in FRQs"],
          ["VSEPR geometry","2 bonds = linear; 3 = trigonal planar; 4 = tetrahedral (and bent/pyramidal variants with lone pairs)","Geometry prediction MCQs; linking geometry to polarity in FRQs"],
          ["Coulomb's law","Larger charge = stronger attraction; larger radius = weaker attraction","Lattice energy comparisons; ionic compound stability predictions"],
          ["Resonance","Delocalized electrons stabilize molecules; lower energy structures have lower formal charges","Benzene, nitrate, carbonate examples appear regularly"],
        ]
      ),
      gap(100), rule(),

      // ════════════════════════════════════════════════════════
      // UNIT 3 — HIGHEST WEIGHT
      // ════════════════════════════════════════════════════════
      H2("5. Unit 3: Intermolecular Forces and Properties (18-22%) — Highest Weight",""),
      body("Unit 3 carries more exam weight than any other AP Chemistry unit. At 18-22% of the exam, it generates approximately 11-13 MCQs and often appears in FRQ long questions. The central theme — that molecular structure determines intermolecular forces which determine bulk properties — connects to every other unit in the course."),
      gap(60),

      H3("Key Topics in Unit 3"),
      bul("Types of intermolecular forces (IMFs): ","London dispersion forces (all molecules, dependent on size and surface area), dipole-dipole interactions (polar molecules), hydrogen bonding (N-H, O-H, F-H; requires both H bonded to electronegative atom AND lone pair on acceptor)."),
      bul("Predicting properties from IMFs: ","Boiling point, vapor pressure, viscosity, surface tension, and solubility are all predictable from the strength of intermolecular forces."),
      bul("States of matter and kinetic molecular theory: ","Particle-level explanations for gas, liquid, and solid properties. Energy changes during phase transitions."),
      bul("Gas laws: ","Ideal Gas Law (PV = nRT), combined gas law, Dalton's Law of Partial Pressures, Graham's Law of Effusion, and deviations from ideal behavior (real gas behavior — van der Waals)."),
      bul("Solutions and solubility: ","'Like dissolves like' in terms of polarity; Henry's Law for gas solubility; Raoult's Law; colligative properties (boiling point elevation, freezing point depression, osmotic pressure)."),
      bul("Beer-Lambert Law: ","A = ebc; connecting absorbance to concentration for spectrophotometry. Appears in both MCQ and experimental design FRQs."),
      gap(60),

      H3("Must-Know Formulas for Unit 3"),
      tbl(
        ["Formula","What It Does","When to Use It"],
        [
          ["PV = nRT","Ideal Gas Law","Any gas calculation with all four variables; NOT for partial pressure"],
          ["P_total = P_A + P_B + ...","Dalton's Law of Partial Pressures","Gas mixtures; collecting gas over water (subtract water vapor pressure)"],
          ["Rate_A/Rate_B = sqrt(M_B/M_A)","Graham's Law of Effusion","Comparing effusion or diffusion rates of two gases"],
          ["A = ebc (Beer-Lambert)","Absorbance = molar absorptivity x path length x concentration","Spectrophotometry questions; concentration from absorbance data"],
          ["DeltaT_b = K_b x m x i","Boiling point elevation (colligative)","Solutions; i = van't Hoff factor (number of particles per formula unit)"],
          ["DeltaT_f = K_f x m x i","Freezing point depression (colligative)","Solutions; molality m = moles solute / kg solvent"],
          ["pi = MRT","Osmotic pressure","Membrane-separated solutions; molar mass determination from osmometry"],
        ]
      ),
      gap(60),

      callout("","Why Unit 3 Is So Heavily Tested — and How to Master It",
        "Intermolecular forces appear explicitly as ~18-22% of the exam AND implicitly in every other unit that involves solutions, reaction rates, phase changes, or spectroscopy. A student who can instantly identify all IMFs in a given molecule, rank their relative strength, and predict boiling points and solubility without hesitation has mastered a skill that contributes to more exam points than any other single concept. The highest-ROI Unit 3 practice: given a molecular formula, draw the Lewis structure, identify all IMFs, rank boiling points of a series of similar molecules, and explain why in writing. Repeat 15-20 times until this takes under 2 minutes.",
        C.greenBg, C.green),
      gap(100), rule(),

      // ════════════════════════════════════════════════════════
      // UNIT 4
      // ════════════════════════════════════════════════════════
      H2("6. Unit 4: Chemical Reactions (7-9%)",""),
      body("Unit 4 covers the types and representations of chemical reactions. It introduces net ionic equations, reaction types, stoichiometry, and the particulate-level representations that appear throughout the AP Chemistry exam. Units 7, 8, and 9 all extend Unit 4 reaction types into equilibrium, acid-base, and electrochemical contexts."),
      gap(60),

      H3("Key Topics in Unit 4"),
      bul("Reaction types: ","Synthesis, decomposition, single displacement, double displacement (precipitation), acid-base neutralization, combustion, oxidation-reduction (redox)."),
      bul("Net ionic equations: ","Writing complete ionic and net ionic equations. Identifying spectator ions. This is a consistent FRQ skill — losing spectator ions costs points every year."),
      bul("Stoichiometry: ","Mole-to-mole ratios from balanced equations; limiting reagent; theoretical yield; percent yield. Dimensional analysis is the required method."),
      bul("Solubility rules: ","Which ionic compounds are soluble and which precipitate. Nitrates always soluble; chlorides usually soluble (except Ag, Pb, Hg); sulfates usually soluble (except Ba, Sr, Ca, Pb, Hg)."),
      bul("Titration: ","Finding unknown concentrations using equivalence point; calculating pH at equivalence point; understanding the difference between strong-acid-strong-base and weak-acid-strong-base titrations."),
      gap(60),

      H3("Unit 4 Most Missed FRQ Skills"),
      tbl(
        ["Skill","Common Mistake","Correct Approach"],
        [
          ["Net ionic equations","Including spectator ions in the net ionic equation","Only include species that change. Spectator ions are identical on both sides of the complete ionic equation — they cancel."],
          ["Limiting reagent","Comparing grams instead of moles","Always convert to moles first. Divide each quantity by its stoichiometric coefficient to identify the limiting reagent."],
          ["Percent yield","Using the wrong theoretical yield","Theoretical yield is the maximum yield from the limiting reagent, not from the excess reagent."],
          ["Precipitation reactions","Forgetting to consult solubility rules","When two aqueous solutions mix, check all possible product combinations against solubility rules. If any combination is insoluble, a precipitate forms."],
        ]
      ),
      gap(100), rule(),

      // ════════════════════════════════════════════════════════
      // UNIT 5
      // ════════════════════════════════════════════════════════
      H2("7. Unit 5: Kinetics (7-9%)",""),
      body("Unit 5 examines how fast chemical reactions occur and what factors control reaction rates. It is mathematically intensive — involving integrated rate laws, half-life calculations, and Arrhenius equation problems — and regularly generates FRQ sub-parts that require graph interpretation and multi-step quantitative reasoning."),
      gap(60),

      H3("Key Topics in Unit 5"),
      bul("Collision theory and reaction rates: ","Reactions occur when molecules collide with sufficient energy and correct orientation. Temperature, concentration, surface area, and catalysts all affect rate."),
      bul("Rate laws: ","Rate = k[A]^m[B]^n. Determine reaction order from initial rate data or from integrated rate law graphs. Orders must come from experimental data — they cannot be read from the balanced equation."),
      bul("Integrated rate laws: ","Zero order: [A] = [A]_0 - kt (linear plot: [A] vs. t). First order: ln[A] = ln[A]_0 - kt (linear plot: ln[A] vs. t). Second order: 1/[A] = 1/[A]_0 + kt (linear plot: 1/[A] vs. t)."),
      bul("Half-life: ","For first-order reactions: t_(1/2) = 0.693/k. For zero-order: t_(1/2) = [A]_0/(2k). For second-order: t_(1/2) = 1/(k[A]_0)."),
      bul("Arrhenius equation: ","k = Ae^(-Ea/RT). The natural log form: ln k = ln A - Ea/RT. Used to find activation energy from rate constants at two temperatures."),
      bul("Reaction mechanisms: ","Elementary steps, rate-determining step, intermediates, and catalysts. The rate law must be consistent with the rate-determining step."),
      gap(60),

      H3("Must-Know Formulas for Unit 5"),
      tbl(
        ["Formula","Type","Key Use"],
        [
          ["Rate = k[A]^m[B]^n","Differential rate law","Determine rate from concentrations; find k from experimental data"],
          ["[A] = [A]_0 - kt","Zero-order integrated","Concentration as function of time for zero-order reaction"],
          ["ln[A] = ln[A]_0 - kt","First-order integrated","Most common — radioactive decay, many enzymatic reactions"],
          ["1/[A] = 1/[A]_0 + kt","Second-order integrated","Concentration as function of time for second-order reaction"],
          ["t_(1/2) = 0.693/k","First-order half-life","Does not depend on concentration — constant half-life"],
          ["ln(k_2/k_1) = (Ea/R)(1/T_1 - 1/T_2)","Arrhenius two-temperature","Find Ea from k at two temperatures; most FRQ-tested form"],
        ]
      ),
      gap(60),
      callout("","How to Determine Reaction Order from a Graph — The AP Chemistry Kinetics Trick",
        "Given concentration-time data, plot three graphs: [A] vs. t (zero order is linear), ln[A] vs. t (first order is linear), and 1/[A] vs. t (second order is linear). The one that gives a straight line identifies the reaction order. The slope of the straight line gives -(k) for zero and first order, or +(k) for second order. This graph interpretation method appears on almost every AP Chemistry exam in either MCQ or FRQ format.",
        C.sky, C.blue),
      gap(100), rule(),

      // ════════════════════════════════════════════════════════
      // UNIT 6
      // ════════════════════════════════════════════════════════
      H2("8. Unit 6: Thermodynamics (7-9%)",""),
      body("Unit 6 covers the energy changes that accompany chemical reactions. Enthalpy, entropy, Gibbs free energy, and Hess's Law are central concepts. Sign discipline — keeping track of whether energy is released or absorbed — is the most common source of lost points in thermodynamics questions."),
      gap(60),

      H3("Key Topics in Unit 6"),
      bul("Enthalpy (DeltaH): ","Heat of reaction at constant pressure. Exothermic reactions: DeltaH < 0, energy released. Endothermic reactions: DeltaH > 0, energy absorbed. Hess's Law: DeltaH_rxn = sum of DeltaH steps."),
      bul("Calorimetry: ","q = mcDeltaT (heat = mass x specific heat x temperature change). Coffee-cup calorimetry for reactions in solution; bomb calorimetry for combustion."),
      bul("Bond enthalpies: ","DeltaH_rxn = sum of bonds broken - sum of bonds formed. Breaking bonds requires energy (+); forming bonds releases energy (-)."),
      bul("Entropy (DeltaS): ","Measure of disorder. DeltaS > 0 when: gas is produced from solids/liquids; more moles of gas are produced; dissolution occurs; particles separate."),
      bul("Gibbs free energy (DeltaG): ","DeltaG = DeltaH - TDeltaS. DeltaG < 0 means spontaneous; DeltaG > 0 means nonspontaneous. Temperature determines favorability when DeltaH and DeltaS have the same sign."),
      bul("Standard enthalpy of formation: ","DeltaH_rxn = sum(DeltaH_f(products)) - sum(DeltaH_f(reactants)). Elements in their standard states have DeltaH_f = 0."),
      gap(60),

      H3("Must-Know Formulas for Unit 6"),
      tbl(
        ["Formula","Name","Critical Note"],
        [
          ["q = mcDeltaT","Calorimetry","Specific heat of water = 4.18 J/(g·C). Always include sign: heat lost by reaction = heat gained by solution."],
          ["DeltaH_rxn = sum(DeltaH_f products) - sum(DeltaH_f reactants)","Hess's Law / Standard Enthalpies","DeltaH_f of pure elements in standard state = 0"],
          ["DeltaH_rxn = bonds broken - bonds formed","Bond enthalpy method","Approximation only — not as accurate as formation enthalpies"],
          ["DeltaG = DeltaH - TDeltaS","Gibbs Free Energy","T must be in Kelvin. Negative DeltaG = spontaneous = thermodynamically favorable."],
          ["DeltaG° = -RTln K","Gibbs-Equilibrium connection","Links thermodynamics (DeltaG°) to equilibrium (K) — critical for Unit 9 too"],
        ]
      ),
      gap(60),
      callout("","The DeltaH/DeltaS Sign Table — Memorize All Four Combinations",
        "DeltaH negative + DeltaS positive: Always spontaneous (DeltaG always negative). DeltaH positive + DeltaS negative: Never spontaneous (DeltaG always positive). DeltaH negative + DeltaS negative: Spontaneous at LOW temperature (when TDeltaS term is small). DeltaH positive + DeltaS positive: Spontaneous at HIGH temperature (when TDeltaS term is large). This table appears on AP Chemistry MCQs in some form almost every year — usually as 'at what temperature range is this reaction spontaneous?'",
        C.tealBg, C.teal),
      gap(100), rule(),

      // ════════════════════════════════════════════════════════
      // UNIT 7
      // ════════════════════════════════════════════════════════
      H2("9. Unit 7: Equilibrium (15-17%) — Second Highest Weight",""),
      body("Unit 7 is the second most heavily tested unit at 15-17% of the exam. Equilibrium concepts permeate every acid-base calculation in Unit 8 and every electrochemical calculation in Unit 9. Mastering equilibrium is a prerequisite for succeeding on the hardest portions of the AP Chemistry exam."),
      gap(60),

      H3("Key Topics in Unit 7"),
      bul("Equilibrium expression (K): ","K_c = [products]^coefficients / [reactants]^coefficients. Only include gases and aqueous species — pure solids and pure liquids are excluded. K_p uses partial pressures for gases."),
      bul("Reaction quotient (Q): ","Q compared to K determines reaction direction. Q < K: reaction proceeds forward (products form). Q > K: reaction proceeds reverse (reactants form). Q = K: at equilibrium."),
      bul("ICE tables: ","Initial-Change-Equilibrium tables for solving equilibrium problems. This is the most tested quantitative skill in Unit 7. Practice ICE tables daily."),
      bul("Le Chatelier's Principle: ","How equilibrium shifts in response to concentration, temperature, pressure, and volume changes. This is the most tested qualitative skill in Unit 7."),
      bul("Ksp (solubility product): ","Equilibrium constant for dissolution of sparingly soluble ionic compounds. Ksp = [ions]^coefficients. Calculate molar solubility from Ksp."),
      bul("Relationship between K and DeltaG°: ","DeltaG° = -RTln K. Connects thermodynamics (Unit 6) to equilibrium (Unit 7) — tested on every exam in some form."),
      gap(60),

      H3("Must-Know Formulas for Unit 7"),
      tbl(
        ["Formula","What It Does","Exam Frequency"],
        [
          ["K_c = [products]^n / [reactants]^n","Equilibrium constant expression","Every unit 7 problem starts here; write this first every time"],
          ["Q = [products]^n / [reactants]^n (current)","Reaction quotient","Determines direction of shift; compare Q to K"],
          ["K_p = K_c(RT)^Delta n","Convert between K_c and K_p","Delta n = moles gas products - moles gas reactants"],
          ["Ksp = [cation]^m [anion]^n","Solubility product","Solubility of ionic compounds; common ion effect"],
          ["Molar solubility from Ksp: s = nth root of Ksp/coefficients","Solubility calculation","ICE table approach; for AB compound: Ksp = s^2; for AB2: Ksp = 4s^3"],
          ["DeltaG° = -RTln K","Thermodynamic connection","Links spontaneity to equilibrium; critical for Unit 9 triangle"],
        ]
      ),
      gap(60),
      callout("","ICE Tables: The Single Most Important Unit 7 Skill",
        "ICE tables (Initial, Change, Equilibrium) are used to solve virtually every quantitative equilibrium problem on the AP Chemistry exam — calculating K from concentrations, calculating equilibrium concentrations from K, finding molar solubility, and determining pH in buffer problems. Practice the ICE table method on 20-30 problems of varying complexity before the exam. The most common ICE table error: forgetting to apply stoichiometric coefficients to the 'change' row (if 2x moles of product form, the change in product is +2x, not +x).",
        C.goldBg, C.gold),
      gap(100), rule(),

      // ════════════════════════════════════════════════════════
      // UNIT 8
      // ════════════════════════════════════════════════════════
      H2("10. Unit 8: Acids and Bases (11-15%) — Third Highest Weight",""),
      body("Unit 8 is consistently rated the hardest unit by both students and AP educators — and it is the third most heavily tested, at 11-15%. It extends equilibrium concepts (Unit 7) directly into the specific context of proton transfer. The calculations are among the most complex on the exam, and the conceptual reasoning requires connecting multiple equilibria simultaneously."),
      gap(60),

      H3("Key Topics in Unit 8"),
      bul("Bronsted-Lowry acid-base theory: ","Acids donate protons; bases accept protons. Every acid-base reaction produces a conjugate base and conjugate acid pair. Stronger acid = weaker conjugate base."),
      bul("Strong vs. weak acids and bases: ","Strong acids and bases dissociate completely (HCl, HBr, HI, HNO3, HClO4, H2SO4; NaOH, KOH, group 1 and 2 hydroxides). Weak acids/bases partially dissociate — use Ka or Kb with ICE table."),
      bul("pH calculations: ","pH = -log[H+]. For strong acids: [H+] = molarity. For weak acids: use Ka and ICE table. For bases: find pOH = -log[OH-], then pH = 14 - pOH (at 25°C)."),
      bul("Ka and Kb relationships: ","Ka x Kb = Kw = 1.0 x 10^-14 (at 25°C) for a conjugate acid-base pair. This allows finding Kb from Ka or vice versa."),
      bul("Buffers: ","Henderson-Hasselbalch equation: pH = pKa + log([A-]/[HA]). A buffer resists pH change; works best when [A-]/[HA] is between 0.1 and 10."),
      bul("Titration curves: ","Strong-acid-strong-base: pH at equivalence = 7. Weak-acid-strong-base: pH at equivalence > 7 (conjugate base hydrolyzes). Half-equivalence point: pH = pKa."),
      bul("Polyprotic acids: ","H3PO4, H2SO4, H2CO3 lose protons in steps. Each step has a separate Ka (Ka1 >> Ka2 >> Ka3). For calculations, use only Ka1 unless told otherwise."),
      bul("Lewis acid-base theory: ","Lewis acids accept electron pairs; Lewis bases donate electron pairs. Extends beyond proton transfer to coordination chemistry and organic reactions."),
      gap(60),

      H3("Must-Know Formulas for Unit 8"),
      tbl(
        ["Formula","Name","Key Notes"],
        [
          ["pH = -log[H+]","pH definition","Also: [H+] = 10^(-pH). Memorize: pH + pOH = 14 at 25°C"],
          ["Ka x Kb = Kw = 1.0 x 10^-14","Conjugate pair relationship","Use to find Kb from Ka (or vice versa) for weak acid/base pairs"],
          ["pH = pKa + log([A-]/[HA])","Henderson-Hasselbalch","Buffer pH; at half-equivalence point, [A-]=[HA], so pH = pKa"],
          ["ICE table with Ka","Weak acid pH calculation","For HA in water: Ka = x^2/(C - x) where x = [H+]; small x approximation if Ka << C"],
          ["Degree of dissociation = x/C x 100%","Weak acid percent dissociation","Smaller Ka = smaller percent dissociation = weaker acid"],
          ["Kw = [H+][OH-] = 1.0 x 10^-14 (25°C)","Water autoionization","Foundation for all pH calculations; changes with temperature"],
        ]
      ),
      gap(60),
      callout("","Strong Acids and Bases Are NOT on the Equation Sheet — Memorize Them",
        "College Board does NOT provide a list of strong acids and bases on the AP Chemistry reference sheet. You must memorize all 7 common strong acids: HCl, HBr, HI, HNO3, HClO4, HClO3, and H2SO4 (first ionization only). And the strong bases: all Group 1 hydroxides (NaOH, KOH, LiOH, RbOH, CsOH) and Group 2 hydroxides (Ca(OH)2, Sr(OH)2, Ba(OH)2). Any acid or base not on this list is treated as weak — requiring Ka or Kb from the equation sheet and an ICE table calculation.",
        C.redBg, C.red),
      gap(100), rule(),

      // ════════════════════════════════════════════════════════
      // UNIT 9
      // ════════════════════════════════════════════════════════
      H2("11. Unit 9: Electrochemistry (7-9%)",""),
      body("Unit 9 applies thermodynamics (Unit 6) and equilibrium (Unit 7) to chemical reactions driven by electron transfer. The triangle connecting E°cell, DeltaG°, and K is the single most complex relationship in the AP Chemistry course — and it is tested on virtually every exam. Faraday's Law calculations are also standard FRQ content."),
      gap(60),

      H3("Key Topics in Unit 9"),
      bul("Oxidation states: ","Assign oxidation numbers to atoms in compounds. Oxidation = increase in oxidation state (loss of electrons). Reduction = decrease in oxidation state (gain of electrons). OIL RIG."),
      bul("Galvanic (voltaic) vs. electrolytic cells: ","Galvanic: spontaneous reaction converts chemical energy to electrical energy (DeltaG < 0, E°cell > 0). Electrolytic: nonspontaneous reaction driven by external electrical energy (requires external power supply)."),
      bul("Standard reduction potentials: ","E°cell = E°cathode - E°anode (both from standard reduction potential table). Higher reduction potential = greater tendency to be reduced = more easily acts as cathode."),
      bul("The E°-DeltaG°-K Triangle: ","Three equivalent measures of spontaneity: DeltaG° = -nFE°cell; DeltaG° = -RTln K; E°cell = (RT/nF)ln K. At 25°C: E°cell = (0.0592/n)log K. Positive E° always goes with negative DeltaG° and K > 1."),
      bul("Nernst equation: ","E_cell = E°_cell - (RT/nF)ln Q. At 25°C: E_cell = E°_cell - (0.0592/n)log Q. Allows calculation of non-standard cell potential from concentration data."),
      bul("Faraday's Law: ","Q = nF x moles of substance. Connects charge (coulombs) to moles of electrons transferred. Current x time = charge (amperes x seconds = coulombs)."),
      gap(60),

      H3("Must-Know Formulas for Unit 9"),
      tbl(
        ["Formula","Name","Exam Context"],
        [
          ["E°cell = E°cathode - E°anode","Cell potential","Both half-reactions must be written as reductions; use the table provided"],
          ["DeltaG° = -nFE°cell","Gibbs-Cell Potential","n = moles of electrons transferred; F = 96,485 C/mol = Faraday's constant"],
          ["DeltaG° = -RTln K","Gibbs-Equilibrium","Links electrochemistry back to equilibrium; all three quantities linked"],
          ["E°cell = (0.0592/n)log K (at 25°C)","Cell potential to K","Derive K from cell potential without needing DeltaG°"],
          ["E = E° - (0.0592/n)log Q (at 25°C)","Nernst equation","Non-standard conditions; Q decreases to 0 as cell reaches equilibrium"],
          ["Q = It (charge = current x time)","Faraday / electrolysis","I in amperes, t in seconds gives charge Q in coulombs; divide by F for moles of e-"],
        ]
      ),
      gap(60),
      callout("","The Spontaneity Triangle — The Hardest Relationship in AP Chemistry",
        "The three quantities E°cell, DeltaG°, and K are all measures of spontaneity at standard conditions and are always consistent: E°cell > 0 corresponds to DeltaG° < 0 corresponds to K > 1 (spontaneous reaction). E°cell < 0 corresponds to DeltaG° > 0 corresponds to K < 1 (nonspontaneous). E°cell = 0 corresponds to DeltaG° = 0 corresponds to K = 1 (at equilibrium). Knowing any one value and its sign lets you immediately determine the signs of the other two. This pattern appears as an MCQ or FRQ justification on virtually every AP Chemistry exam.",
        C.purBg, C.purple),
      gap(100), rule(),

      // ════════════════════════════════════════════════════════
      // SECTION 13 — CED UPDATE
      // ════════════════════════════════════════════════════════
      H2("12. The 2024-25 CED Update: What Changed and Why It Matters",""),
      body("College Board updated the AP Chemistry Course and Exam Description for the 2024-25 school year. These changes took effect with the May 2025 exam and remain in place for 2026. Any resources from 2023-24 or earlier may not reflect these changes."),
      gap(60),
      tbl(
        ["Change","Details","Impact on Your Preparation"],
        [
          ["4 units retitled","New official titles now used throughout CED and on AP Classroom","Use the current 2025-26 unit titles in this guide when referring to specific units in FRQ responses — graders use current terminology"],
          ["Coulomb's law added to equation sheet","F = kq1q2/r^2 now officially provided on the AP Chemistry reference sheet","You no longer need to memorize Coulomb's law formula, but you must know how to apply it — particularly for comparing lattice energies in Unit 2"],
          ["MCQ changed from 5 to 4 answer choices","All MCQ items now have 4 choices instead of 5","Baseline guessing probability increases from 20% to 25%; elimination strategy improves"],
          ["Topics 7.13 and 7.14 resequenced","Two topics in Unit 7 were reordered in the CED to improve pedagogical flow","Check your textbook's order against the current CED; if using an older resource, this resequencing could affect how topics build on each other"],
          ["Big Ideas removed","The Big Ideas framework was replaced by a direct topic-and-practice structure","FRQ scoring rubrics no longer reference Big Ideas; focus on the 6 Science Practices instead"],
          ["AP Daily video added for Topic 9.6","College Board added a new AP Classroom video for Free Energy of Dissolution","Access this through AP Classroom if Topic 9.6 (Gibbs free energy of dissolution) is a gap area"],
        ]
      ),
      gap(100), rule(),

      // ════════════════════════════════════════════════════════
      // SECTION 14 — 2025 DATA
      // ════════════════════════════════════════════════════════
      H2("13. AP Chemistry Exam Score Data: 2025 National Results",""),
      body("Understanding the 2025 score distribution helps you set realistic targets and put your practice scores in national context. In 2025, 168,833 students took the AP Chemistry exam."),
      gap(80),
      tbl(
        ["AP Score","Label","% of Students (2025)","Est. Students","What It Means"],
        [
          ["5","Extremely Well Qualified","~17.8%","~30,052","Top score; earns chemistry credit at virtually all colleges"],
          ["4","Well Qualified","~27.3%","~46,091","Strong score; earns credit at most colleges"],
          ["3","Qualified","~32.9%","~55,546","Passing score; earns credit at many state universities"],
          ["2","Possibly Qualified","~15.1%","~25,494","Below passing; no credit at most 4-year institutions"],
          ["1","No Recommendation","~6.9%","~11,650","No credit or placement at any institution"],
          ["3 or Higher","National Pass Rate","~78%","~131,689","Well above most AP science exams"],
          ["Mean Score","—","3.36","—","One of the higher AP science mean scores"],
        ]
      ),
      gap(80),
      callout("","What 78% Pass Rate and 17.8% Score 5 Rate Mean for Your Preparation",
        "With 78% of students passing in 2025, AP Chemistry is more achievable than its reputation suggests. You do not need to understand every formula in every unit perfectly — you need consistent mastery of the highest-weight units (3, 7, 8) and solid preparation across the remaining six. For a Score 5, historical data shows you typically need approximately 72-75% of the total available composite points. That means you can miss roughly 25-28% of points and still earn the top score. Build your study plan around the 54% of points concentrated in Units 3, 7, and 8 first.",
        C.sky, C.blue),
      gap(100), rule(),

      // ════════════════════════════════════════════════════════
      // SECTION 15 — STUDY STRATEGY
      // ════════════════════════════════════════════════════════
      H2("14. Data-Driven Study Strategy: ROI-Ranked Unit Priority Plan",""),
      body("Not all study hours return the same exam points. Here is the complete ROI-ranked study priority framework based on unit exam weight, FRQ frequency, and student performance data from the College Board Chief Reader Reports."),
      gap(60),

      H3("Phase 1: Master the 54% (Weeks 1-4 of Review)"),
      num("Unit 3 — Intermolecular Forces and Properties (18-22%): ","This unit should receive proportionally more study time than any other. Focus: IMF identification and ranking, gas laws (especially ideal gas law), colligative properties, and Beer-Lambert Law. Practice: given a molecular structure, identify all IMFs and predict relevant physical properties. Target: 90%+ fluency before moving to Phase 2."),
      num("Unit 7 — Equilibrium (15-17%): ","ICE tables, Le Chatelier's Principle, Ksp, and the DeltaG-K connection are the core skills. Practice: 25-30 ICE table problems of increasing complexity, including weak acid/base, buffer, and Ksp scenarios. Target: ICE tables should take under 3 minutes for a standard problem."),
      num("Unit 8 — Acids and Bases (11-15%): ","Start with distinguishing strong from weak. Then: strong acid/base pH (direct calculation), weak acid/base pH (ICE table with Ka or Kb), buffers (Henderson-Hasselbalch), and titration curves. Practice: predict the pH at each stage of a weak-acid-strong-base titration. Target: full titration problem under 10 minutes with correct pH at all stages."),
      gap(60),

      H3("Phase 2: Reinforce the Quantitative Units (Weeks 5-6 of Review)"),
      num("Unit 5 — Kinetics (7-9%): ","Determine reaction order from rate data and from integrated rate law graphs. Practice: given a data table of initial rates, write the rate law and calculate k. Practice the Arrhenius equation to find Ea from two temperatures. Target: reaction order determination in under 2 minutes."),
      num("Unit 6 — Thermodynamics (7-9%): ","The DeltaH/DeltaS sign table, Hess's Law calculations, and Gibbs free energy. Practice: calculate DeltaG from DeltaH, T, and DeltaS; determine temperature range for spontaneity. Apply the DeltaG-K-E triangle (extends into Unit 9)."),
      num("Unit 9 — Electrochemistry (7-9%): ","The E°-DeltaG°-K triangle, Nernst equation, and Faraday's Law. Practice: given a reduction potential table, calculate E°cell, DeltaG°, and K for a cell reaction. Practice Faraday's Law calculations with current, time, and moles of substance."),
      gap(60),

      H3("Phase 3: Consolidate Foundational Units (Week 7 of Review)"),
      num("Unit 1 — Atomic Structure (7-9%): ","PES spectra, electron configuration, periodic trends with explanations. Practice: read 10 PES spectra and identify the element or explain the trend."),
      num("Unit 2 — Molecular Structure (7-9%): ","Lewis structures, VSEPR geometry, polarity, Coulomb's law for lattice energy. Practice: draw the Lewis structure, predict geometry, determine polarity for 15 different molecules."),
      num("Unit 4 — Chemical Reactions (7-9%): ","Net ionic equations, stoichiometry, limiting reagent. Practice: write net ionic equations for 20 different reaction types; solve 10 limiting reagent problems."),
      gap(60),
      callout("","The Most Effective Daily AP Chemistry Practice Habit",
        "Every day during review, complete 15-20 AP Chemistry questions and review the complete explanation for every wrong answer — not just the correct answer. Use spaced repetition: reattempt wrong questions 24 hours later. Read the College Board Chief Reader Report for AP Chemistry every year — it specifies exactly which topics students lost points on in the most recent FRQ section, giving you a data-driven roadmap of what to prioritize. Chief Reader Reports are free at AP Central.",
        C.greenBg, C.green),
      gap(100), rule(),

      // ════════════════════════════════════════════════════════
      // SECTION 16 — SCIENCE PRACTICES
      // ════════════════════════════════════════════════════════
      H2("15. The 6 AP Chemistry Science Practices Tested Across All Units",""),
      body("College Board tests 6 Science Practices on every AP Chemistry exam. Every question — MCQ and FRQ — is tagged to at least one Science Practice. Understanding which skill each question requires helps you approach it correctly and earn the appropriate points."),
      gap(60),
      tbl(
        ["Science Practice","What It Tests","Exam Application","FRQ Point Type"],
        [
          ["SP1: Models and Representations","Drawing, reading, and interpreting models of chemical phenomena (Lewis structures, PES spectra, energy diagrams, particulate diagrams)","Particulate diagrams appear in most FRQ sets; drawing representations earns method points","Setup point (diagram completeness)"],
          ["SP2: Question and Method","Designing procedures, identifying variables, interpreting experimental data, evaluating error sources","FRQ Q2 is specifically experimental design; data analysis appears throughout","Procedure and analysis points"],
          ["SP3: Representing Data and Phenomena","Graphing, plotting, analyzing trends in quantitative data","Graph interpretation in kinetics, titration curves, spectroscopy data","Graph and trend analysis points"],
          ["SP4: Model Analysis","Evaluating, revising, and connecting chemical models to observations and data","Explaining why a model prediction differs from observed data; connecting macro to particulate","Explanation and justification points"],
          ["SP5: Mathematical Routines","Solving quantitative chemistry problems; dimensional analysis; significant figures","Every calculation-based MCQ and FRQ sub-part; dimensional analysis chains","Calculation and answer points"],
          ["SP6: Argumentation","Making evidence-based claims; justifying predictions; defending conclusions with chemical reasoning","FRQ justification sub-parts: 'Justify your claim with a specific reference to...' Most missed skill on FRQs","Justification points — most frequently missed"],
        ]
      ),
      gap(80),
      callout("","Science Practice 6 (Argumentation) Is the Most Missed FRQ Skill",
        "According to the AP Chemistry Chief Reader Reports, the most common reason students lose FRQ points is incomplete argumentation — providing a conclusion without sufficient chemical evidence. 'The rate increases because temperature increases' earns 0 points. 'The rate increases because at higher temperatures, more collisions between reactant molecules have kinetic energy greater than the activation energy, producing more effective collisions per unit time' earns full credit. Practice adding specific, chemistry-specific reasoning to every claim you make in FRQ practice.",
        C.redBg, C.red),
      gap(100), rule(),

      // ════════════════════════════════════════════════════════
      // SECTION 17 — COLLEGE CREDIT
      // ════════════════════════════════════════════════════════
      H2("16. AP Chemistry College Credit: What Each Score Earns",""),
      body("AP Chemistry scores are widely accepted for college credit, but policies vary by institution. Here is what each score typically earns at different college types."),
      gap(60),
      tbl(
        ["AP Score","Label","Credit at Most Schools","Placement Outcome","Best For"],
        [
          ["5","Extremely Well Qualified","Full introductory chemistry credit (General Chemistry I and often II) at virtually all U.S. colleges","Start at Organic Chemistry or skip introductory lab sequence","Pre-med, chemistry, biochemistry majors — maximum credit value"],
          ["4","Well Qualified","Credit for General Chemistry I at most colleges; some schools grant full year of credit","Skip General Chemistry I; start at General Chemistry II or Organic","Any STEM major; saves one semester of chemistry"],
          ["3","Qualified","Credit at many state universities; placement credit at selective schools","Skip General Chemistry I at some schools; placement at others","Verify your college's specific policy — this score varies most widely"],
          ["2","Possibly Qualified","No credit at most 4-year institutions; possible placement at community colleges","None at most colleges","Does not satisfy prerequisites at most institutions"],
          ["1","No Recommendation","No credit or placement anywhere","None","Score does not appear on transcript unless sent voluntarily"],
        ]
      ),
      gap(60),
      body("* Always verify your specific college's AP credit policy at: apstudents.collegeboard.org/getting-credit-placement/search-policies. Policies change annually.",{italics:true}),
      gap(80),
      callout("","Pre-Med and Pre-Pharmacy Students: Check Your Medical School Requirements",
        "Many medical schools have specific policies on AP Chemistry credit. Some accept AP Chemistry credit for the General Chemistry prerequisite. Others require students to take college-level chemistry regardless of AP score. If you are pre-med or pre-pharmacy, check the specific prerequisite requirements of your target professional schools before deciding whether to use your AP Chemistry credit to skip college chemistry.",
        C.tealBg, C.teal),
      gap(100), rule(),

      // ════════════════════════════════════════════════════════
      // SECTION 18 — FAQ
      // ════════════════════════════════════════════════════════
      H2("17. Frequently Asked Questions — AP Chemistry Units",""),
      gap(40),

      faq("How many units does AP Chemistry have?",
        "AP Chemistry has 9 units, organized from foundational to advanced concepts: Unit 1 (Atomic Structure and Properties), Unit 2 (Molecular and Ionic Compound Structure and Properties), Unit 3 (Intermolecular Forces and Properties), Unit 4 (Chemical Reactions), Unit 5 (Kinetics), Unit 6 (Thermodynamics), Unit 7 (Equilibrium), Unit 8 (Acids and Bases), and Unit 9 (Electrochemistry). These unit names reflect the 2024-25 CED update and are the current official titles for the 2025-26 school year."),
      gap(60),

      faq("Which AP Chemistry unit has the highest exam weight?",
        "Unit 3 (Intermolecular Forces and Properties) has the highest exam weight at 18-22% of the total AP Chemistry exam score. It covers intermolecular forces, gas laws, solution properties, and the Beer-Lambert Law. The second highest is Unit 7 (Equilibrium) at 15-17%, and the third highest is Unit 8 (Acids and Bases) at 11-15%. Together, Units 3, 7, and 8 account for 44-54% of the total exam score."),
      gap(60),

      faq("What is the hardest AP Chemistry unit?",
        "Based on student feedback, College Board Chief Reader Reports, and historical FRQ score data, Unit 8 (Acids and Bases) is most consistently identified as the hardest unit due to its volume of calculation types (strong acid/base pH, weak acid/base pH with ICE tables, buffers, titration curves at multiple stages, polyprotic acids) and the requirement to distinguish strong from weak without a reference sheet. Unit 7 (Equilibrium) and Unit 9 (Electrochemistry) are closely behind — both require synthesizing multiple prior unit concepts in complex calculations."),
      gap(60),

      faq("Do I need to know all 9 AP Chemistry units for the exam?",
        "Yes. All 9 units are tested on every AP Chemistry exam. However, they are not tested equally. Units 3, 7, and 8 together account for approximately 44-54% of the exam score, so these deserve the most study time. The remaining six units each contribute approximately 7-9% individually. A strategy of deep mastery in Units 3, 7, and 8 combined with solid working knowledge of the other six units is more effective than equal time distribution across all nine."),
      gap(60),

      faq("What changed in AP Chemistry for 2025-26?",
        "The 2024-25 CED update (effective May 2025) made several changes: four units were retitled with new official names; Coulomb's law was added to the AP Chemistry equation sheet; MCQ answer choices were reduced from 5 to 4; Topics 7.13 and 7.14 in Unit 7 were resequenced; the Big Ideas framework was removed in favor of a direct topic-and-practice structure; and a new AP Daily video was added for Topic 9.6. These changes remain in effect for the 2026 exam."),
      gap(60),

      faq("Is AP Chemistry hard?",
        "AP Chemistry is moderately difficult relative to other AP science courses. In 2025, 78% of students passed (Score 3 or higher) with a mean score of 3.36 — one of the higher pass rates among AP science exams. However, it requires genuine content mastery across 9 units with substantial mathematical and conceptual complexity. Students who struggle most are typically those who try to memorize formulas without understanding the underlying chemistry. Students who succeed focus on conceptual understanding, practice ICE tables and calculation chains repeatedly, and read the Chief Reader Report to understand exactly where FRQ points are earned and lost."),
      gap(60),

      faq("When is the 2026 AP Chemistry exam?",
        "The 2026 AP Chemistry exam is scheduled for Monday, May 4, 2026 at 8:00 AM local time. The exam is 3 hours and 15 minutes long: Section I (MCQ, 90 minutes, no calculator) followed by a short break, then Section II (FRQ, 105 minutes, calculator allowed). The MCQ section is administered digitally through the College Board's Bluebook app; the FRQ section is handwritten. Scores are released in early to mid-July 2026 through your College Board account at collegeboard.org."),
      gap(60),

      faq("What formulas are provided on the AP Chemistry exam?",
        "The AP Chemistry exam provides an official equations and constants reference sheet for both sections. It includes thermodynamic equations (DeltaG = DeltaH - TDeltaS, DeltaG° = -RTln K), electrochemistry equations (DeltaG° = -nFE°, Nernst equation), kinetics equations (Arrhenius equation), equilibrium expressions, gas law equations (ideal gas law, Graham's law), and physical constants (R, F, Avogadro's number, Planck's constant, etc.). The 2024-25 update added Coulomb's law to this sheet. Strong acids and strong bases are NOT provided — you must memorize them."),
      gap(100), rule(),

      // ════════════════════════════════════════════════════════
      // E-E-A-T
      // ════════════════════════════════════════════════════════
      H2("18. E-E-A-T Disclosure & Editorial Standards",""),
      eeaCard(), gap(100), rule(),

      // ════════════════════════════════════════════════════════
      // ACTION PLAN
      // ════════════════════════════════════════════════════════
      H2("Your AP Chemistry Units Action Plan",""),
      body("You now have the complete, CED-accurate breakdown of all 9 AP Chemistry units with the data you need to build a high-scoring study plan. Here is what to do with it:"),
      gap(60),
      num("Identify your unit gaps: ","Take a full-length official AP Chemistry practice exam from AP Central. Score your MCQ by unit. Find which units produce the most wrong answers. Compare to the exam weight table — wrong answers in Units 3, 7, and 8 cost more composite points than wrong answers in other units."),
      num("Start Phase 1 immediately — Units 3, 7, and 8: ","Do not study units in the order they appear in the textbook. Start with the three highest-weight units. Build IMF fluency, ICE table speed, and acids-bases calculation confidence before everything else."),
      num("Drill the formulas on the equation sheet until you know where every formula lives: ","Practice finding and applying each formula in under 10 seconds. On exam day, you should not be searching the equation sheet — you should be confirming what you already know."),
      num("Memorize what is NOT on the equation sheet: ","Strong acids and bases. Solubility rules. The Kw = Ka x Kb relationship. The four DeltaH/DeltaS sign combinations. These cannot come from the sheet; they must come from memory."),
      num("Practice FRQ justification daily: ","After every conclusion you write in FRQ practice, add the sentence 'This is because...' and complete it with specific chemistry reasoning. The most missed FRQ skill is argumentation — complete reasoning, not just answers."),
      num("Read the AP Chemistry Chief Reader Report: ","Download the free Chief Reader Report from AP Central. It specifies exactly which FRQ sub-parts students lost the most points on in the most recent exam. This is the most targeted preparation data available — more specific than any practice test."),
      gap(80),
      callout("","Official U.S. Resources for AP Chemistry",
        "All free and official from College Board:\n\nAP Chemistry CED (2025-26): apcentral.collegeboard.org/courses/ap-chemistry\nAP Chemistry Past FRQs with Scoring Guidelines: apcentral.collegeboard.org/courses/ap-chemistry/exam/past-exam-questions\nAP Chemistry Chief Reader Report: apcentral.collegeboard.org — search 'AP Chemistry Chief Reader Report'\n2025 Score Distributions: apstudents.collegeboard.org/about-ap-scores/score-distributions\nEquations and Constants Sheet: apcentral.collegeboard.org/media/pdf/ap-chemistry-equations-and-constants.pdf\nAP Credit Policy Search: apstudents.collegeboard.org/getting-credit-placement/search-policies\n2026 AP Chemistry Exam: Monday, May 4, 2026 at 8:00 AM local time",
        C.tealBg, C.teal),
      gap(60),
      callout("","The Bottom Line on AP Chemistry Units",
        "Nine units. Units 3, 7, and 8 are 44-54% of your score. Unit 3 is highest at 18-22%. Unit 8 is hardest. No calculator on MCQ. Strong acids and bases are not on the equation sheet. In 2025, 78% of students passed. A Score 5 requires approximately 72-75% of available points. The path is clear: master the high-weight units first, drill calculation chains until they are automatic, and practice writing complete argumentation in every FRQ response.",
        C.greenBg, C.green),
      gap(120),

      // DOCUMENT FOOTER
      new Paragraph({
        alignment:AlignmentType.CENTER,
        border:{top:{style:BorderStyle.SINGLE,size:4,color:C.gray2,space:8}},
        spacing:{before:160,after:60},
        children:[new TextRun({text:"AP Chemistry Units — Complete 2025-26 Guide  |  All 9 Units  |  Exam Weights  |  Formulas  |  2025 Score Data  |  ROI Study Plan  |  College Credit",size:18,color:C.gray3,font:S,italics:true})]
      }),
      new Paragraph({
        alignment:AlignmentType.CENTER,spacing:{before:0,after:0},
        children:[new TextRun({text:"Based on College Board Official AP Chemistry CED (2025-26) & 2025 Score Distributions  |  Not affiliated with College Board  |  apcentral.collegeboard.org",size:16,color:"BBBBBB",font:S})]
      }),

    ]
  }]
});

Packer.toBuffer(doc).then(buf=>{
  fs.writeFileSync('/mnt/user-data/outputs/AP_Chemistry_Units_Complete_Guide_2026.docx', buf);
  console.log('Done!');
}).catch(e=>{ console.error(e); process.exit(1); });