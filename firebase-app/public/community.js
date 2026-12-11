import {collection,onSnapshot} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';
import {faculty} from '/faculty.js?v=planner1';
const officialPlans={
  DA:{label:'DA — علم البيانات والذكاء الاصطناعي',year:'2025',url:'https://it.yu.edu.jo/images/2026website/Bac_plan2025/ITCS-DA-Study_Plan_2025.pdf'},
  DRG:{label:'DRG — الواقع الرقمي وتطوير الألعاب',year:'2025',url:'https://it.yu.edu.jo/images/2026website/Bac_plan2025/ITCS-DRG-Study_Plan_2025.pdf'},
  BIT:{label:'BIT — تكنولوجيا معلومات الأعمال',year:'2025',url:'https://it.yu.edu.jo/images/2026website/Bac_plan2025/ITCS-BIT-Study_Plan_2025.pdf'},
  CS:{label:'CS — علوم الحاسوب',year:'2025',url:'https://it.yu.edu.jo/images/2026website/Bac_plan2025/ITCS-CS-Study_Plan_2025.pdf'},
  CIS:{label:'CIS — نظم المعلومات الحاسوبية',year:'2025',url:'https://it.yu.edu.jo/images/2026website/Bac_plan2025/ITCS-CIS-Study_Plan_2025.pdf'},
  CYS:{label:'CYS — الأمن السيبراني',year:'2025',url:'https://it.yu.edu.jo/images/2026website/Bac_plan2025/ITCS-CYS-Study_Plan_2025.pdf'},
  CSE:{label:'CSE — مسار CSE',year:'2025',url:'https://it.yu.edu.jo/'},
};
// The study plans are rendered as a real SVG/HTML diagram.  Keeping the
// course data separate from the view means every card remains keyboard
// accessible, selectable, and easy to update without relying on image
// coordinates.
const course=(code,name,prereq='')=>({code,name,prereq});
const treePlans={
  DA:{columns:[
    ['المتطلبات السابقة',[course('STAT 111','مبادئ الإحصاء'),course('MATH 101','تفاضل وتكامل (1)'),course('MATH 241','جبر خطي'),course('CS 142','هياكل متقطعة'),course('CIS 120','مقدمة في نظم المعلومات والبرمجة')]],
    ['الأساسيات',[course('DA 201','أساسيات علم البيانات'),course('DA 201L','مختبر برمجة علم البيانات','DA 201'),course('DA 202','أساسيات الذكاء الاصطناعي','CS 210'),course('DA 220','نظم الحوسبة لعلم البيانات والذكاء الاصطناعي'),course('CIS 260','نظم قواعد البيانات'),course('DA 332','هندسة البيانات وتحليلاتها','DA 201 و CIS 260')]],
    ['مواد التخصص الإجباري',[course('DA 340','تمثيل واستدلال المعرفة','DA 202'),course('DA 350','التعلم الآلي والشبكات العصبونية','DA 202'),course('DA 350L','مختبر التعلم الآلي','DA 350'),course('DA 360','تمييز الأنماط','DA 350'),course('DA 370','تنقيب البيانات ومستودعاتها','DA 350'),course('DA 380','نمذجة البيانات ومحاكاتها','CIS 260 و STAT 111'),course('DA 450','التعلم العميق','DA 350')]],
    ['اختياري وتخرج',[course('DA 460','البيانات الضخمة والمرئية','DA 332'),course('DA 470','معالجة اللغات الطبيعية وتنقيب النصوص','DA 370'),course('DA 480','الروبوتات المتنقلة الذكية','DA 350'),course('DA 482','مسائل وخوارزميات التحسين','MATH 241 و STAT 111'),course('DA 483','تحليل بيانات الوسائط والشبكات الاجتماعية','DA 370'),course('DA 492','موضوعات خاصة','DA 201 و DA 202'),course('DA 498','تدريب عملي'),course('DA 499','مشروع تخرج')]]
  ]},
  DRG:{columns:[
    ['المتطلبات السابقة',[course('MATH 101','تفاضل وتكامل (1)'),course('CS 111','البرمجة بلغة مختارة'),course('CS 130','أساسيات نظم التشغيل','CS 111'),course('CS 142','هياكل متقطعة','MATH 101'),course('CIS 120','مقدمة في نظم المعلومات والبرمجة')]],
    ['الأساسيات',[course('CS 210','البرمجة الكينونية','CS 111'),course('CS 210L','مختبر البرمجة الكينونية','CS 210'),course('CS 253','تراكيب البيانات والخوارزميات','CS 210'),course('CIS 214','البرمجة المرئية','CIS 120 و CS 210'),course('DRG 201','رياضيات وفيزياء الألعاب','MATH 101'),course('DRG 202','النمذجة والتحريك ثنائية الأبعاد','DRG 201'),course('DRG 210','مقدمة في تطوير الألعاب','CS 210')]],
    ['مواد التخصص الإجباري',[course('DRG 302','النمذجة والتحريك ثلاثية الأبعاد','DRG 202'),course('DRG 310','تطوير الألعاب المتقدم','DRG 210'),course('DRG 350','تصميم وتطوير الواقع الرقمي','DRG 302'),course('DRG 352','تطبيقات الواقع الرقمي','DRG 350'),course('DRG 360','تصميم الصوتيات والمؤثرات للألعاب','DRG 202'),course('DRG 410','تصميم واجهة المستخدم وتجربة المستخدم','DRG 310'),course('DRG 420','الذكاء الاصطناعي للألعاب','DRG 310')]],
    ['اختياري وتخرج',[course('DRG 330','تسويق الألعاب وكسب المال','DRG 310'),course('DRG 380','تحليل بيانات الألعاب','DRG 310'),course('DRG 430','القصة المصورة للواقع الرقمي','DRG 350'),course('DRG 440','تحسين الألعاب وضبط الأداء','DRG 350'),course('DRG 450','الأنظمة اللمسية للواقع الرقمي','DRG 350'),course('DRG 460','ميكانيكا اللعبة ونمطها','DRG 310'),course('DRG 492','موضوعات خاصة في تطوير الألعاب'),course('DRG 498','تدريب عملي'),course('DRG 499A','مشروع تخرج (1)'),course('DRG 499B','مشروع تخرج (2)','DRG 499A')]]
  ]},
  BIT:{columns:[
    ['المتطلبات السابقة',[course('STAT 111','مبادئ الإحصاء'),course('MATH 101','تفاضل وتكامل (1)'),course('CS 142','هياكل متقطعة'),course('CYS 230','مبادئ الأمن السيبراني')]],
    ['الأساسيات',[course('BIT 201','نظم المعلومات الإدارية'),course('BIT 221','التجارة الإلكترونية'),course('BIT 250','إدارة الأعمال'),course('BIT 332','إدارة الموارد'),course('BIT 370','تطبيقات الأعمال'),course('BIT 381','تطوير تطبيقات الإنترنت')]],
    ['مواد التخصص الإجباري',[course('BIT 364','إدارة المشاريع'),course('BIT 370L','مختبر نظم تخطيط الموارد'),course('BIT 385','تمثيل مرئي للبيانات'),course('BIT 461','إدارة وضبط الأداء'),course('BIT 481','تطبيقات الذكاء الاصطناعي للأعمال'),course('BIT 483','ذكاء الأعمال')]],
    ['اختياري وتخرج',[course('BIT 484','تطبيقات الذكاء الاصطناعي في الأعمال'),course('BIT 490','موضوعات خاصة'),course('BIT 497','شهادة تدريبية'),course('BIT 498','تدريب عملي'),course('BIT 499','مشروع تخرج')]]
  ]},
  CS:{columns:[
    ['المتطلبات السابقة',[course('STAT 111','مبادئ الإحصاء'),course('MATH 101','تفاضل وتكامل (1)'),course('MATH 102','تفاضل وتكامل (2)'),course('CS 142','هياكل متقطعة')]],
    ['الأساسيات',[course('CS 111','البرمجة بلغة مختارة'),course('CS 111L','مختبر البرمجة'),course('CS 130','أساسيات نظم التشغيل'),course('CS 210','البرمجة الكينونية','CS 111'),course('CS 220','تصميم منطق الحاسوب'),course('CS 253','تراكيب البيانات والخوارزميات','CS 210'),course('CS 332','تراسل البيانات والشبكات')]],
    ['مواد التخصص الإجباري',[course('CS 310','برمجة متقدمة','CS 210'),course('CS 342','النظرية الحاسوبية','CS 142'),course('CS 355','حل المسائل','CS 253'),course('CS 376','الذكاء الاصطناعي','CS 253'),course('CS 411','برمجة تطبيقات الهواتف الذكية','CS 310'),course('CS 432','معمارية الحاسوب','CS 253')]],
    ['اختياري وتخرج',[course('CS 360','الشبكات اللاسلكية'),course('CS 380','الرسم بالحاسوب'),course('CS 433','معمارية وتطبيقات خدمات الإنترنت'),course('CS 440','اختبار البرمجيات'),course('CS 470','النظم الخبيرة'),course('CS 480','معالجة الصور'),course('CS 492','موضوعات خاصة'),course('CS 498','تدريب عملي'),course('CS 499A','مشروع تخرج (1)'),course('CS 499B','مشروع تخرج (2)')]]
  ]},
  CIS:{columns:[
    ['المتطلبات السابقة',[course('STAT 111','مبادئ الإحصاء'),course('MATH 101','تفاضل وتكامل (1)'),course('CS 142','هياكل متقطعة'),course('CYS 230','مبادئ الأمن السيبراني')]],
    ['الأساسيات',[course('CIS 111','البرمجة بلغة مختارة'),course('CIS 120','مقدمة في نظم المعلومات والبرمجة'),course('CIS 210','البرمجة الكينونية'),course('CIS 214','البرمجة المرئية','CIS 120 و CS 210'),course('CIS 253','تراكيب البيانات'),course('CIS 260','نظم قواعد البيانات'),course('CIS 332','تراسل البيانات والشبكات')]],
    ['مواد التخصص الإجباري',[course('CIS 340','تحليل وتصميم النظم'),course('CIS 350','تطبيقات نظم المعلومات'),course('CIS 360','تطوير نظم قواعد البيانات'),course('CIS 367','مستودعات البيانات'),course('CIS 382','الحوسبة السحابية','CIS 260'),course('CIS 440','اختبار البرمجيات'),course('CIS 468','إدارة البيانات الضخمة','CIS 260')]],
    ['اختياري وتخرج',[course('CIS 450','التنقيب عن البيانات','CS 253'),course('CIS 464','استرجاع المعلومات'),course('CIS 470','النظم الذكية'),course('CIS 480','معالجة الصور'),course('CIS 492','موضوعات خاصة'),course('CIS 498','تدريب عملي'),course('CIS 499','مشروع تخرج')]]
  ]},
  CYS:{columns:[
    ['المتطلبات السابقة',[course('STAT 111','مبادئ الإحصاء'),course('MATH 101','تفاضل وتكامل (1)'),course('CS 142','هياكل متقطعة'),course('CS 111','البرمجة بلغة مختارة')]],
    ['الأساسيات',[course('CYS 210','البرمجة الكينونية'),course('CYS 220','شبكات الحاسوب'),course('CYS 230','مبادئ الأمن السيبراني'),course('CYS 240','مدخل إلى الأمن السيبراني'),course('CYS 253','تراكيب البيانات'),course('CYS 260','نظم قواعد البيانات')]],
    ['مواد التخصص الإجباري',[course('CYS 310','برمجة الويب الآمن'),course('CYS 330','الاختراق الأخلاقي'),course('CYS 331','سرية وخصوصية البيانات'),course('CYS 340','أمن الشبكات'),course('CYS 360','تحقيقات الأدلة الرقمية'),course('CYS 370','إدارة المخاطر والموازنات'),course('CYS 380','التدقيق في الأمن السيبراني')]],
    ['اختياري وتخرج',[course('CYS 410','أمن التطبيقات'),course('CYS 430','أمن الحوسبة السحابية'),course('CYS 440','علم التشفير'),course('CYS 460','الاستجابة للحوادث'),course('CYS 480','مختبر أمن المعلومات'),course('CYS 498','تدريب عملي'),course('CYS 499','مشروع تخرج')]]
  ]},
  CSE:{columns:[
    ['المتطلبات السابقة',[course('STAT 111','مبادئ الإحصاء'),course('MATH 101','تفاضل وتكامل (1)'),course('CS 142','هياكل متقطعة'),course('CYS 230','مبادئ الأمن السيبراني')]],
    ['الأساسيات',[course('CSE 210','البرمجة الكينونية'),course('CSE 220','شبكات الحاسوب'),course('CSE 230','مبادئ الأمن السيبراني'),course('CSE 240','مدخل إلى الأمن السيبراني'),course('CSE 253','تراكيب البيانات'),course('CSE 260','نظم قواعد البيانات')]],
    ['مواد التخصص الإجباري',[course('CSE 310','برمجة الويب الآمن'),course('CSE 315','لغة الآلة'),course('CSE 330','الاختراق الأخلاقي'),course('CSE 340','أمن الشبكات'),course('CSE 350','تطبيقات الأمن السيبراني'),course('CSE 360','تحقيقات الأدلة الرقمية'),course('CSE 370','إدارة أمن المعلومات')]],
    ['اختياري وتخرج',[course('CSE 380','التدقيق في الأمن السيبراني'),course('CSE 430','أمن الحوسبة السحابية'),course('CSE 433','الاستجابة للحوادث'),course('CSE 440','علم التشفير'),course('CSE 460','تحليل البرمجيات الخبيثة'),course('CSE 480','مختبر أمن المعلومات'),course('CSE 498','تدريب عملي'),course('CSE 499','مشروع تخرج')]]
  ]}
};
// The CIS plan supplied by the user is kept as structured data so it can use
// the same interactive experience as every other major, while still keeping
// its exact course groups, prerequisites, elective-hour targets, and course
// hours from the standalone HTML file.
const cisInteractivePlan={
  groups:{
    core:{label:'المتطلبات الإجبارية',limit:0},
    g1:{label:'المجموعة الأولى',limit:9},
    g2:{label:'المجموعة الثانية',limit:3},
    g3:{label:'المجموعة الثالثة',limit:3}
  },
  courses:[
    ['CS111','CS 111','البرمجة بلغة مختارة',3,[],'core',true],['CS111L','CS 111L','مقدمة البرمجة بلغة مختارة (مختبر)',3,['CS111'],'core',true],['CS210','CS 210','البرمجة الكائنية',3,['CS111'],'core',false],['CS210L','CS 210L','مختبر البرمجة الكائنية',1,['CS111'],'core',false],['CIS120','CIS 120','مقدمة في نظم المعلومات والبرمجة',3,[],'core',true],['CYS230','CYS 230','مبادئ الأمن السيبراني',3,['CS111'],'core',false],['CS253','CS 253','تراكيب البيانات والخوارزميات',3,['CS210'],'core',false],['CS310','CS 310','برمجة متقدمة',3,['CS210'],'core',false],['DA202','DA 202','أساسيات الذكاء الاصطناعي',3,['CS210'],'core',false],['CIS240','CIS 240','مدخل إلى هندسة البرمجيات',3,['CIS120'],'core',false],['CIS214','CIS 214','البرمجة المرئية',3,['CIS120'],'core',false],['CIS260','CIS 260','نظم قواعد البيانات',3,['CIS120'],'core',true],['CS332','CS 332','أساسيات البيانات والشبكات',3,['CYS230'],'core',false],['CS332L','CS 332L','مختبر تواصل البيانات والشبكات',1,['CS332'],'core',false],['CIS382','CIS 382','الحوسبة السحابية',3,['CIS260','CS332'],'core',false],['CIS467A','CIS 467A','تنقيب البيانات',3,['CS253'],'core',false],['CIS464','CIS 464','نظم استرجاع المعلومات',3,['CS253'],'core',false],['DA350','DA 350','التعلم الآلي والشبكات العصبية',3,['DA202'],'core',false],['CIS340','CIS 340','نمذجة وتصميم الكائنات',3,['CIS240'],'core',false],['CIS342','CIS 342','تحليل وتصميم النظم',3,['CIS240'],'core',false],['CIS340L','CIS 340L','مختبر التحليل والتصميم الكائني',1,['CIS340'],'core',false],['CIS440','CIS 440','اختبار البرمجيات والتحقق منها',3,['CIS340L'],'core',false],['CIS467L','CIS 467L','أمن معلومات وتشفير',3,['CIS467A'],'core',false],['MATH101','MATH 101','تفاضل وتكامل (1)',3,[],'core',true],['CS142','CS 142','هياكل متقطعة',3,['MATH101'],'core',false],['CIS260L','CIS 260L','تمنيع نظم قواعد البيانات',3,['CIS260'],'core',false],['BIT364','BIT 364','تخطيط وإدارة المشاريع',3,['CIS260'],'core',false],['BIT381','BIT 381','تطوير تطبيقات الإنترنت (1)',3,['CIS260'],'core',true],['CIS460','CIS 460','تطبيقات البيانات الضخمة',3,['CIS260'],'core',false],['CIS360','CIS 360','تطبيقات ومعالجة الإدراك',3,['CIS260'],'core',false],['CIS367','CIS 367','مستودعات البيانات',3,['CIS260'],'core',false],['CIS265','CIS 265','إدارة نظم قواعد البيانات',3,['CIS260'],'core',false],['STAT111','STAT 111','مبادئ الإحصاءات (1)',3,[],'core',true],['CIS498','CIS 498','التدريب العملي',3,['#90'],'core',false],['CIS499','CIS 499','مشروع التخرج',3,['#90'],'core',false],['CIS210','CIS 210','علم المعلومات الصحية',3,['CIS120'],'g1',false],['CIS235','CIS 235','نظم الرعاية الصحية',3,['CIS120'],'g1',false],['CIS375','CIS 375','الذكاء الاصطناعي',3,['DA202'],'g1',false],['CIS481','CIS 481','تطوير نظم معلومات الرعاية الصحية',3,['CIS360'],'g1',false],['CIS492','CIS 492','معلومات دلالية',3,['CIS360'],'g1',false],['CIS369','CIS 369','هندسة نظم المعلومات',3,['CIS360'],'g1',false],['CIS370','CIS 370','النظم الذكية وإدارة المعرفة',3,['CS210','CS332'],'g1',false],['CIS443','CIS 443','رؤية وجودة معلومات الرعاية',3,['CS210','CS332'],'g1',false],['CIS480','CIS 480','تطبيقات في التعلم العميق',3,['CS332','BIT381'],'g1',false],['CIS227','CIS 227','الاتصال بين الإنسان والحاسوب',3,['CS210L'],'g1',false],['CIS241','CIS 241','لغات البرمجة',3,['CIS375'],'g1',false],['CIS497','CIS 497','شهادة رقمية',3,[],'g1',false],['CIS256','CIS 256','تحليلات الطاقات',3,['CS253'],'g1',false],['CIS441','CIS 441','توثيق جودة البرمجيات',3,['CIS440'],'g1',false],['CIS472','CIS 472','تنقيب البيانات التطبيقية',3,['CIS467A'],'g1',false],['CIS411','CIS 411','برمجة تطبيقات الهواتف الذكية',3,[],'g2',false],['CIS281','CIS 281','نظم الوسائط المتعددة',3,[],'g2',false],['BIT222','BIT 222','قواعد بيانات متقدمة',3,[],'g2',false],['BIT481','BIT 481','تطوير تطبيقات الإنترنت (2)',3,['BIT381'],'g2',false],['MKT310','MKT 310','ذكاء الأعمال',3,[],'g2',false],['BA101','BA 101','مبادئ الإدارة',3,[],'g2',false],['MATH241','MATH 241','جبر خطي (1)',3,['MATH101'],'g3',false],['MATH332','MATH 332','نظم عددي (1)',3,['CS142'],'g3',false],['STAT101','STAT 101','مبادئ الإحصاء (1)',3,[],'g3',false]
  ]
};
// Coordinates and labels below are copied from the standalone interactive
// CIS 2025 file supplied by the user. The map is kept as data so it can be
// rendered inside the authenticated planner while retaining the same shape.
const cisTreeCourses=[
 ['CS111','CS 111','البرمجة بلغة مختارة',3,[],'r','core',530,95],['CS111L','CS 111L','مقدمة البرمجة بلغة مختارة',3,['CS111'],'r','core',8,193],['CS210L','CS 210L','مختبر البرمجة الكائنية',1,['CS111'],'b','core',158,193],['CS210','CS 210','البرمجة الكائنية',3,['CS111'],'b','core',310,193],['CIS120','CIS 120','مقدمة في نظم المعلومات والبرمجة',3,[],'r','core',695,188],['CYS230','CYS 230','مبادئ الأمن السيبراني',3,['CS111'],'b','core',1080,188],['CS253','CS 253','تراكيب البيانات والخوارزميات',3,['CS210'],'b','core',12,292],['CS310','CS 310','جافا متقدمة',3,['CS210'],'b','core',157,292],['DA202','DA 202','أساسيات الذكاء الاصطناعي',3,['CS210'],'b','core',300,292],['CIS240','CIS 240','مدخل إلى هندسة البرمجيات',3,['CIS120'],'b','core',442,292],['CIS214','CIS 214','البرمجة المرئية',3,['CIS120'],'b','core',597,292],['CIS260','CIS 260','نظم قواعد البيانات',3,['CIS120'],'r','core',778,292],['CS332','CS 332','أساسيات البيانات والشبكات',3,['CYS230'],'b','core',1082,292],['CIS382','CIS 382','الحوسبة السحابية',3,['CIS260','CS332'],'b','core',942,350],['CS332L','CS 332L','مختبر تواصل البيانات والشبكات',1,['CS332'],'b','core',1082,375],['CIS467A','CIS 467A','تنقيب البيانات',3,['CS253'],'b','core',8,378],['CIS464','CIS 464','نظم استرجاع المعلومات',3,['CS253'],'b','core',162,378],['DA350','DA 350','التعلم الآلي والشبكات العصبية',3,['DA202'],'b','core',308,378],['CIS340','CIS 340','نمذجة وتصميم الكائنات',3,['CIS240'],'b','core',455,390],['CIS342','CIS 342','تحليل وتصميم النظم',3,['CIS240'],'b','core',598,390],['CIS467L','CIS 467L','أمن معلومات وتشفير',3,['CIS467A'],'b','core',5,472],['CIS440','CIS 440','اختبار البرمجيات والتحقق منها',3,['CIS340L'],'b','core',155,462],['CIS340L','CIS 340L','مختبر التحليل والتصميم الكائني',1,['CIS340'],'b','core',310,462],['CIS260L','CIS 260L','تمنيع نظم قواعد البيانات',3,['CIS260'],'b','core',448,484],['BIT364','BIT 364','تخطيط وإدارة المشاريع',3,['CIS260'],'b','core',588,484],['BIT381','BIT 381','تطوير تطبيقات الإنترنت 1',3,['CIS260'],'r','core',730,484],['CIS460','CIS 460','تطبيقات البيانات الضخمة',3,['CIS260'],'b','core',870,484],['CIS360','CIS 360','تطبيقات ومعالجة الإدراك',3,['CIS260'],'b','core',1012,484],['CIS367','CIS 367','مستودعات البيانات',3,['CIS260'],'b','core',1152,484],['CIS265','CIS 265','إدارة نظم قواعد البيانات',3,['CIS260'],'b','core',1294,484],['MATH101','MATH 101','تفاضل وتكامل (1)',3,[],'r','core',115,552],['CS142','CS 142','هياكل متقطعة',3,['MATH101'],'b','core',295,552],['CIS499','CIS 499','مشروع التخرج',3,['#90'],'b','core',910,560],['CIS498','CIS 498','التدريب العملي',3,['#90'],'b','core',1150,560],['STAT111','STAT 111','مبادئ الإحصاءات (1)',3,[],'r','core',1300,560],['CIS210','CIS 210','علم المعلومات الصحية',3,['CIS120'],'e','g1'],['CIS235','CIS 235','نظم الرعاية الصحية',3,['CIS120'],'e','g1'],['CIS375','CIS 375','الذكاء الاصطناعي',3,['DA202'],'e','g1'],['CIS481','CIS 481','تطوير نظم معلومات الرعاية الصحية',3,['CIS360'],'e','g1'],['CIS492','CIS 492','معلومات دلالية',3,['CIS360'],'e','g1'],['CIS369','CIS 369','هندسة نظم المعلومات',3,['CIS360'],'e','g1'],['CIS370','CIS 370','النظم الذكية وإدارة المعرفة',3,['CS210','CS332'],'e','g1'],['CIS443','CIS 443','رؤية وجودة معلومات الرعاية',3,['CS210','CS332'],'e','g1'],['CIS480','CIS 480','تطبيقات في التعلم العميق',3,['CS332','BIT381'],'e','g1'],['CIS227','CIS 227','الاتصال بين الإنسان والحاسوب',3,['CS210L'],'e','g1'],['CIS241','CIS 241','لغات البرمجة',3,['CIS375'],'e','g1'],['CIS497','CIS 497','شهادة رقمية',3,[],'e','g1'],['CIS256','CIS 256','تحليلات الطاقات',3,['CS253'],'e','g1'],['CIS441','CIS 441','توثيق جودة البرمجيات',3,['CIS440'],'e','g1'],['CIS472','CIS 472','تنقيب البيانات التطبيقية',3,['CIS467A'],'e','g1'],['CIS411','CIS 411','برمجة تطبيقات الهواتف الذكية',3,[],'e','g2'],['CIS281','CIS 281','نظم الوسائط المتعددة',3,[],'e','g2'],['BIT222','BIT 222','قواعد بيانات متقدمة',3,[],'e','g2'],['BIT481','BIT 481','تطوير تطبيقات الإنترنت 2',3,['BIT381'],'e','g2'],['MKT310','MKT 310','ذكاء الأعمال',3,[],'e','g2'],['BA101','BA 101','مبادئ الإدارة',3,[],'e','g2'],['MATH241','MATH 241','جبر خطي (1)',3,['MATH101'],'e','g3'],['MATH332','MATH 332','نظم عددي (1)',3,['CS142'],'e','g3'],['STAT101','STAT 101','مبادئ الإحصاء (1)',3,[],'e','g3']
];
const cisTreeGroups={g1:['المجموعة الأولى: اختيار 9 ساعات',9],g2:['المجموعة الثانية: اختيار 3 ساعات',3],g3:['المجموعة الثالثة: اختيار 3 ساعات',3]};
const normalizePlanCode=value=>String(value||'').replace(/\s+/g,'').toUpperCase();
const planPrereqs=value=>[...(String(value||'').matchAll(/[A-Z]{2,5}\s?\d{3}[A-Z]?/gi))].map(match=>normalizePlanCode(match[0]));
const interactivePlanData=major=>{
  if(major==='CIS'){
    return {
      groups:cisInteractivePlan.groups,
      courses:cisInteractivePlan.courses.map(([id,code,name,hours,prereqs,group,collegeReq])=>({id,code,name,hours,prereqs,group,collegeReq}))
    };
  }
  const map=treePlans[major]||treePlans.DA, groups={}, courses=[];
  map.columns.forEach(([label,items],stage)=>{
    const group='stage'+stage;groups[group]={label,limit:0};
    items.forEach(item=>courses.push({id:normalizePlanCode(item.code),code:item.code,name:item.name,hours:item.hours||(/مختبر|lab/i.test(item.name)?1:3),prereqs:planPrereqs(item.prereq),group,collegeReq:stage===0}));
  });
  return {groups,courses};
};
const formatDate=value=>new Intl.DateTimeFormat('ar-JO',{dateStyle:'medium',timeStyle:'short'}).format(value);
const decode=base64=>Uint8Array.from(atob(base64),x=>x.charCodeAt(0));
export async function encodeFile(file){
  const url=await new Promise((resolve,reject)=>{
    const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file);
  });
  return url.split(',')[1];
}
function controls(node){
  function button(title,run,attributes={}){
    const b=node('button',title,{type:'button',...attributes});b.onclick=run;return b;
  }
  function field(parent,title,name,tag='input',attrs={}){
    const label=node('label',title);
    const input=node(tag,'',{name,...attrs});
    label.append(input);parent.append(label);return input;
  }
  function select(parent,title,name,options){
    const input=field(parent,title,name,'select',{required:''});
    for(const [key,label] of options)input.append(node('option',label,{value:key}));
    return input;
  }
  function form(parent,label,run,options={}){
    const form=node('form'), status=node('p','',{role:'status','aria-live':'polite',class:'status'});
    parent.append(form,status);
    const finish=()=>{
      const send=node('button',label,{type:'submit',class:'primary'});
      form.append(send);
      form.onsubmit=async event=>{
        event.preventDefault();send.disabled=true;status.textContent='';
        try{const info=await run(new FormData(form));status.dataset.error='false';status.textContent=info||'تم الحفظ.';if(options.reset!==false)form.reset();}
        catch(error){status.dataset.error='true';status.textContent=error.message||'تعذّر تنفيذ الطلب.';}
        finally{send.disabled=false;}
      };
    };
    return {form,finish};
  }
  return {button,field,select,form};
}
export function communityPanel({main,user,db,community,reminderRequest,node,names,alarmNav,alarmArea,before}){
  const c=controls(node), wrapper=node('section','',{class:'study-section'});
  const nav=node('nav','',{'aria-label':'أدوات الطالب'}), pane=node('section','',{class:'admin-card',hidden:''});
  wrapper.append(node('h2','أدوات الدراسة'),nav,pane);
  if(before?.parentNode)before.parentNode.insertBefore(wrapper,before);else main.append(wrapper);
  const reminders=collection(db,'students',user.uid,'reminders');
  let activePanel='';
  const tab=(id,title,render)=>{
    const button=c.button(title,()=>{
      activePanel=id;pane.hidden=false;
      for(const b of nav.children)b.setAttribute('aria-pressed',String(b===button));
      pane.replaceChildren(node('h3',title));render();
    });
    nav.append(button);return button;
  };
  const alarmPane=node('section','',{id:'exam-reminders',hidden:''});
  const alarmCard=node('div','',{class:'admin-card'});
  alarmPane.append(alarmCard);
  const notices=node('div','',{role:'status','aria-live':'polite'});
  alarmArea.append(notices,alarmPane);
  const alarmButton=c.button('التنبيهات',()=>{
    alarmPane.hidden=!alarmPane.hidden;
    alarmButton.setAttribute('aria-expanded',String(!alarmPane.hidden));
    if(!alarmPane.hidden)drawAlarms(list);
  },{'aria-expanded':'false','aria-controls':'exam-reminders'});
  alarmNav.append(alarmButton);
  alarmCard.append(node('h3','منبّه الامتحانات'));
  const pushStatus=node('p','',{class:'muted',role:'status'});
  const supported='serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
  const registration=supported?navigator.serviceWorker.register('/reminder-sw.js').catch(()=>null):Promise.resolve(null);
  const pushConfig=reminderRequest({action:'config'}).catch(()=>null);
  const enable=c.button('فعّل إشعارات الجهاز',async()=>{
    enable.disabled=true;
    try{
      if(await Notification.requestPermission()!=='granted')throw new Error('اسمح بالإشعارات من إعدادات المتصفح.');
      const [worker,config]=await Promise.all([registration,pushConfig]);
      if(!worker||!config?.publicKey)throw new Error('إشعارات الجهاز غير متاحة حاليًا.');
      const active=await navigator.serviceWorker.ready;
      const subscription=await active.pushManager.getSubscription()??await active.pushManager.subscribe({
        userVisibleOnly:true,applicationServerKey:decode(config.publicKey.replace(/-/g,'+').replace(/_/g,'/'))
      });
      await reminderRequest({action:'enable',subscription:subscription.toJSON()});
      pushStatus.textContent='إشعارات الموقع مفعّلة على هذا الجهاز.';
    }catch(error){pushStatus.textContent=error.message||'تعذّر تفعيل إشعارات الجهاز.';}
    finally{enable.disabled=false;}
  });
  const disable=c.button('أوقف إشعارات الجهاز',async()=>{
    disable.disabled=true;
    try{
      const worker=await registration;
      const subscription=await worker?.pushManager.getSubscription();
      if(subscription){
        await reminderRequest({action:'disable',endpoint:subscription.endpoint});
        await subscription.unsubscribe();
      }
      pushStatus.textContent='إشعارات الموقع متوقفة على هذا الجهاز.';
    }catch{pushStatus.textContent='تعذّر إيقاف إشعارات الجهاز.';}
    finally{disable.disabled=false;}
  });
  if(supported){
    const actions=node('div','',{class:'study-actions'});
    actions.append(enable,disable);alarmCard.append(actions);
  }else pushStatus.textContent='على iPhone أو iPad، أضف الموقع إلى الشاشة الرئيسية وافتحه من هناك لتفعيل الإشعارات.';
  alarmCard.append(pushStatus);
  const draft=c.form(alarmCard,'حفظ الموعد',async values=>{
    const at=new Date(values.get('at')).getTime();
    if(!Number.isFinite(at)||at<=Date.now())throw new Error('اختر موعدًا في المستقبل.');
    await reminderRequest({action:'save',title:values.get('title').trim(),at,lead:Number(values.get('lead'))});
    return 'تم حفظ الموعد.';
  });
  c.field(draft.form,'عنوان الامتحان أو الكويز','title','input',{required:'',maxlength:'120'});
  c.field(draft.form,'الموعد','at','input',{required:'',type:'datetime-local'});
  c.select(draft.form,'ذكّرني قبل الموعد بـ','lead',[[15,'١٥ دقيقة'],[30,'٣٠ دقيقة'],[60,'ساعة'],[1440,'يوم']]);
  draft.finish();
  const list=node('div');
  alarmCard.append(list);
  let alarms=[];
  const seen=new Set();
  function check(){
    const now=Date.now();
    for(const row of alarms)if(row.at>now&&row.at-row.lead*60000<=now&&!seen.has(row.id)){
      seen.add(row.id);
      const alert=node('p','اقترب موعد «'+row.title+'» — '+formatDate(row.at),{class:'status'});
      notices.append(alert);
    }
    if(!alarmPane.hidden)drawAlarms(list);
  }
  function drawAlarms(list){
    const now=Date.now();
    list.replaceChildren();
    if(!alarms.length)list.append(node('p','ما عندك مواعيد محفوظة.',{class:'muted'}));
    for(const row of alarms){
      const left=Math.ceil((row.at-now)/60000);
      const timer=left<=0?'انتهى الموعد':Math.floor(left/1440)+' يوم، '+Math.floor((left%1440)/60)+' ساعة، '+left%60+' دقيقة';
      const line=node('div','',{class:'admin-row'});
      line.append(node('span',row.title+' · '+formatDate(row.at)+' · '+timer),c.button('إزالة',async()=>{
        try{await reminderRequest({action:'remove',id:row.id});}catch{notices.append(node('p','تعذّر إزالة الموعد.',{class:'status','data-error':'true'}));}
      }));
      list.append(line);
    }
  }
  const unsubscribe=onSnapshot(reminders,snapshot=>{
    alarms=snapshot.docs.map(x=>({id:x.id,...x.data()})).sort((a,b)=>a.at-b.at);check();
  },()=>notices.append(node('p','تعذّر تحميل مواعيدك.',{class:'status','data-error':'true'})));
  const timer=setInterval(check,30000);
  window.addEventListener('pagehide',e=>{if(!e.persisted){unsubscribe();clearInterval(timer);}},{once:true});
  let plannerCache=null, plannerTimer=null;
  const plannerRequest=async op=>{
    if(!plannerCache)plannerCache=await community({action:'planner',op:'list'});
    return plannerCache;
  };
  const plannerSave=async payload=>{const result=await community({action:'planner',...payload});plannerCache=null;return result;};
  const countdown=at=>{
    const minutes=Math.round((Number(at)-Date.now())/60000), absolute=Math.abs(minutes);
    if(minutes<0)return 'منذ '+Math.floor(absolute/1440)+' يوم و'+Math.floor((absolute%1440)/60)+' ساعة';
    return 'بعد '+Math.floor(minutes/1440)+' يوم و'+Math.floor((minutes%1440)/60)+' ساعة و'+(minutes%60)+' دقيقة';
  };
  const clearPlannerTimer=()=>{if(plannerTimer){clearInterval(plannerTimer);plannerTimer=null;}};
  tab('planner-exams','الامتحانات والمواعيد',()=>{
    clearPlannerTimer();
    const draft=c.form(pane,'حفظ الموعد',async values=>{
      const at=new Date(values.get('at')).getTime();
      if(!Number.isFinite(at))throw new Error('اختر التاريخ والوقت.');
      await plannerSave({op:'saveExam',title:values.get('title'),subject:values.get('subject'),kind:values.get('kind'),at,location:values.get('location'),link:values.get('link')});
      await draw();return 'تم حفظ الموعد لحسابك.';
    });
    c.field(draft.form,'اسم الامتحان أو الموعد','title','input',{required:'',maxlength:'120'});
    c.field(draft.form,'المادة','subject','input',{required:'',maxlength:'120'});
    c.select(draft.form,'النوع','kind',[['exam','امتحان'],['quiz','كويز'],['assignment','تسليم واجب'],['important','موعد مهم']]);
    c.field(draft.form,'التاريخ والوقت','at','input',{required:'',type:'datetime-local'});
    c.field(draft.form,'القاعة','location','input',{maxlength:'120',placeholder:'مثال: قاعة 204 أو أونلاين'});
    c.field(draft.form,'الرابط (اختياري)','link','input',{type:'url',maxlength:'300',placeholder:'https://...'});
    draft.finish();
    const content=node('div');pane.append(content);
    async function draw(){
      const data=await plannerRequest();content.replaceChildren();
      if(!data.exams.length)content.append(node('p','لا توجد مواعيد محفوظة بعد.',{class:'muted'}));
      data.exams.forEach(row=>{
        const line=node('div','',{class:'admin-row'}), place=row.location||(row.link?'رابط إلكتروني':'');
        const text=node('span',row.title+' · '+row.subject+' · '+formatDate(row.at)+' · '+countdown(row.at)+(place?' · '+place:''));
        const remove=c.button('حذف',async()=>{remove.disabled=true;await plannerSave({op:'deleteExam',id:row.id});await draw();});
        line.append(text,remove);if(row.link)line.append(node('a','فتح الرابط',{href:row.link,target:'_blank',rel:'noopener'}));content.append(line);
      });
    }
    draw().catch(()=>content.append(node('p','تعذّر تحميل مواعيدك.',{class:'status','data-error':'true'})));
    plannerTimer=setInterval(()=>{if(activePanel==='planner-exams')draw().catch(()=>{});},30000);
  });
  tab('planner-schedule','جدول المحاضرات واللابات',()=>{
    clearPlannerTimer();
    const draft=c.form(pane,'حفظ الحصة',async values=>{await plannerSave({op:'saveSchedule',subject:values.get('subject'),section:values.get('section'),days:values.get('days'),start:values.get('start'),end:values.get('end'),location:values.get('location'),instructor:values.get('instructor')});await draw();return 'تم حفظ الحصة لحسابك.';});
    c.field(draft.form,'المادة','subject','input',{required:'',maxlength:'120'});c.field(draft.form,'الشعبة (اختياري)','section','input',{maxlength:'40'});c.field(draft.form,'الأيام','days','input',{required:'',maxlength:'100',placeholder:'الأحد والثلاثاء'});
    c.field(draft.form,'وقت البداية','start','input',{required:'',type:'time'});c.field(draft.form,'وقت النهاية','end','input',{required:'',type:'time'});c.field(draft.form,'القاعة','location','input',{required:'',maxlength:'120'});c.field(draft.form,'اسم المدرس (اختياري)','instructor','input',{maxlength:'120'});draft.finish();
    const content=node('div');pane.append(content);
    async function draw(){const data=await plannerRequest();content.replaceChildren();if(!data.schedules.length)content.append(node('p','لا يوجد جدول محفوظ بعد.',{class:'muted'}));data.schedules.forEach(row=>{const line=node('div','',{class:'admin-row'});line.append(node('span',row.subject+(row.section?' · شعبة '+row.section:'')+' · '+row.days+' · '+row.start+'–'+row.end+' · '+row.location+(row.instructor?' · '+row.instructor:'')),c.button('حذف',async()=>{await plannerSave({op:'deleteSchedule',id:row.id});await draw();}));content.append(line);});}
    draw().catch(()=>content.append(node('p','تعذّر تحميل جدولك.',{class:'status','data-error':'true'})));
  });
  tab('planner-gpa','حساب المعدل من 100',()=>{
    clearPlannerTimer();
    const baseDraft=c.form(pane,'حفظ المعدل السابق',async values=>{await plannerSave({op:'saveBase',gpa:values.get('baseGpa'),hours:values.get('baseHours')});await draw();return 'تم حفظ معدلك السابق وساعاتك السابقة.';},{reset:false});
    const baseGpa=c.field(baseDraft.form,'المعدل التراكمي السابق من 100','baseGpa','input',{required:'',type:'number',min:'0',max:'100',step:'0.01'});
    const baseHours=c.field(baseDraft.form,'الساعات المجتازة سابقًا','baseHours','input',{required:'',type:'number',min:'0',max:'500',step:'1'});baseDraft.finish();
    const draft=c.form(pane,'حفظ العلامة',async values=>{await plannerSave({op:'saveGrade',subject:values.get('subject'),code:values.get('code'),hours:values.get('hours'),grade:values.get('grade'),term:values.get('term')});await draw();return 'تم حفظ العلامة.';});
    c.field(draft.form,'اسم المادة','subject','input',{required:'',maxlength:'120'});c.field(draft.form,'رمز المادة (اختياري)','code','input',{maxlength:'30'});c.field(draft.form,'عدد الساعات','hours','input',{required:'',type:'number',min:'1',max:'20',step:'1'});c.field(draft.form,'العلامة من 100','grade','input',{required:'',type:'number',min:'0',max:'100',step:'0.01'});c.field(draft.form,'الفصل الدراسي','term','input',{required:'',maxlength:'60',placeholder:'مثال: 2026/2027 - الأول'});draft.finish();
    const content=node('div');pane.append(content);
    async function draw(){
      const data=await plannerRequest(), grades=data.grades, base=data.base||{};
      baseGpa.value=base.gpa??'';baseHours.value=base.hours??'';
      content.replaceChildren();
      const terms=[...new Set(grades.map(x=>x.term).filter(Boolean))];
      const latestTerm=grades.slice().sort((a,b)=>(b.createdAt||0)-(a.createdAt||0))[0]?.term||terms[terms.length-1];
      const current=grades.filter(x=>x.term===latestTerm), currentHours=current.reduce((s,x)=>s+Number(x.hours||0),0), currentPoints=current.reduce((s,x)=>s+Number(x.hours||0)*Number(x.grade||0),0), currentGpa=currentHours?currentPoints/currentHours:null;
      const oldGpa=Number(base.gpa),oldHours=Number(base.hours),validBase=Number.isFinite(oldGpa)&&Number.isInteger(oldHours),newHours=validBase?oldHours+currentHours:0,newGpa=validBase&&newHours?(oldGpa*oldHours+currentPoints)/newHours:null,difference=newGpa===null?null:newGpa-oldGpa;
      const summary=node('div','',{class:'grid'});
      summary.append(node('article','معدل الفصل '+(latestTerm||'الحالي')+': '+(currentGpa===null?'—':currentGpa.toFixed(2))+' / 100',{class:'subject-card'}));
      summary.append(node('article','المعدل التراكمي الجديد: '+(newGpa===null?'أدخل معدلك السابق أولًا':newGpa.toFixed(2)+' / 100'),{class:'subject-card'}));
      summary.append(node('article','الفرق عن المعدل السابق: '+(difference===null?'—':(difference>=0?'+':'')+difference.toFixed(2)),{class:'subject-card'}));
      content.append(summary);
      if(!grades.length)content.append(node('p','أضف موادك وعلاماتها أولًا، ثم يظهر معدل الفصل والتراكمي الجديد.',{class:'muted'}));
      for(const term of terms){const rows=grades.filter(x=>x.term===term),hours=rows.reduce((s,x)=>s+Number(x.hours||0),0),points=rows.reduce((s,x)=>s+Number(x.hours||0)*Number(x.grade||0),0);content.append(node('p','معدل '+term+': '+(hours?(points/hours).toFixed(2):'—')+' / 100',{class:'muted'}));}
      grades.forEach(row=>{const line=node('div','',{class:'admin-row'});line.append(node('span',(row.code?row.code+' · ':'')+row.subject+' · '+row.grade+'/100 · '+row.hours+' ساعات · '+row.term),c.button('حذف',async()=>{await plannerSave({op:'deleteGrade',id:row.id});await draw();}));content.append(line);});
    }
    draw().catch(()=>content.append(node('p','تعذّر تحميل العلامات.',{class:'status','data-error':'true'})));
  });
  tab('study-plans','الخطة الدراسية',()=>{
    clearPlannerTimer();
    const box=node('div','',{class:'official-plan'});
    const options=Object.entries(officialPlans).map(([key,plan])=>[key,plan.label]);
    const select=c.select(box,'اختر التخصص','plan',options);
    const heading=node('h4'),note=node('p','اضغط على مربع المادة نفسها لتحديد المواد التي أنجزتها. ستتحول إلى اللون الأخضر وتبقى محفوظة في حسابك.',{class:'muted'});
    const actions=node('div','',{class:'study-actions'});
    const open=node('a','فتح الخطة الرسمية في صفحة جديدة',{target:'_blank',rel:'noopener'});
    const progress=node('div','',{class:'plan-progress','role':'status','aria-live':'polite'});
    const progressText=node('span','',{class:'plan-progress-text'});
    const progressBar=node('span','',{class:'plan-progress-bar',role:'progressbar','aria-label':'نسبة إنجاز الخطة','aria-valuemin':'0','aria-valuemax':'100','aria-valuenow':'0'});
    const progressFill=node('span','',{class:'plan-progress-fill'});progressBar.append(progressFill);progress.append(progressText,progressBar);
    const updateProgress=(done,total)=>{const count=Math.max(0,Math.min(Number(done)||0,Number(total)||0)),all=Math.max(0,Number(total)||0),percent=all?Math.round(count/all*100):0;progressText.textContent=`نسبة الإنجاز: ${percent}% (${count} من ${all} مادة)`;progressBar.setAttribute('aria-valuenow',String(percent));progressFill.style.width=percent+'%';};
    const shell=node('div','',{class:'plan-board-shell'});
    const board=node('div','',{class:'plan-board',dir:'rtl'});
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('class','plan-lines');svg.setAttribute('viewBox','0 0 1400 960');svg.setAttribute('aria-hidden','true');
    const defs=document.createElementNS('http://www.w3.org/2000/svg','defs');
    for(const [name,color] of [['blue','#1168c9'],['red','#d92e23']]){
      const marker=document.createElementNS('http://www.w3.org/2000/svg','marker');
      marker.setAttribute('id','plan-arrow-'+name);marker.setAttribute('viewBox','0 0 10 10');marker.setAttribute('refX','9');marker.setAttribute('refY','5');marker.setAttribute('markerWidth','7');marker.setAttribute('markerHeight','7');marker.setAttribute('orient','auto-start-reverse');
      const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d','M 0 0 L 10 5 L 0 10 z');path.setAttribute('fill',color);marker.append(path);defs.append(marker);
    }
    const lineGroup=document.createElementNS('http://www.w3.org/2000/svg','g');svg.append(defs,lineGroup);
    const brand=node('div','سنوات IT',{class:'plan-brand'}),title=node('div','',{class:'plan-board-title'});
    const legend=node('div','',{class:'plan-legend'});
    legend.append(node('strong','دليل الخطة'),node('span','إجباري',{class:'legend-required'}),node('span','اختياري',{class:'legend-elective'}),node('span','مادة منجزة',{class:'legend-done'}));
    board.append(svg,brand,title,legend);shell.append(board);
    const status=node('p','',{class:'status','role':'status','aria-live':'polite'});
    const interactiveBody=node('div','',{class:'interactive-plan'});
    actions.append(open);
    shell.hidden=true;
    box.append(select,heading,note,actions,progress,shell,interactiveBody,status);
    let request=0;
    const svgPath=(d,color,kind='blue')=>{
      const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d',d);path.setAttribute('fill','none');path.setAttribute('stroke',color);path.setAttribute('stroke-width','4');path.setAttribute('stroke-linecap','round');path.setAttribute('stroke-linejoin','round');path.setAttribute('marker-end','url(#plan-arrow-'+kind+')');lineGroup.append(path);
    };
    const drawConnection=(source,target,kind='blue')=>{
      const sx=source.x+105,tx=target.x-105,mid=sx+(tx-sx)/2;
      const color=kind==='red'?'#d92e23':'#1168c9';
      svgPath(`M ${sx} ${source.y} C ${mid} ${source.y}, ${mid} ${target.y}, ${tx} ${target.y}`,color,kind);
    };
    const showInteractive=async()=>{
      const sequence=++request,major=select.value,plan=officialPlans[major],curriculum=interactivePlanData(major);
      heading.textContent=plan.label+' · الخطة الرسمية '+plan.year;open.href=plan.url;status.textContent='';status.dataset.error='false';
      let data;
      try{data=await plannerRequest();}catch{data={plan:null};}
      if(sequence!==request)return;
      const raw=data.plan?.major===major?data.plan.completed||[]:[],rawDone=new Set(raw.map(normalizePlanCode));
      const courses=curriculum.courses,byId=new Map(courses.map(course=>[course.id,course]));
      const done=new Set(courses.filter(course=>rawDone.has(course.id)||rawDone.has(normalizePlanCode(course.code))).map(course=>course.id));
      if(major==='CIS'){
        heading.hidden=true;note.hidden=true;actions.hidden=true;progress.hidden=true;shell.hidden=true;
        const page=node('div','',{class:'cis-tree-page',dir:'rtl'}),top=node('div','',{class:'cis-tree-top'}),titleNode=node('div','الخطة الشجرية لتخصص ال CIS/2025',{class:'cis-tree-title'}),statsNode=node('div','',{class:'cis-tree-stats'}),hoursNode=node('span'),groupsNode=node('span'),resetNode=node('button','ابدأ من جديد',{type:'button'}),legendNode=node('div','',{class:'cis-tree-legend'}),wrap=node('div','',{class:'cis-tree-wrap'}),canvas=node('div','',{class:'cis-tree-canvas'}),groupsNodeWrap=node('div','',{class:'cis-tree-groups'}),treeStatus=node('p','',{class:'cis-tree-status','role':'status','aria-live':'polite'});
        const legendItems=[['#d71920','متطلب كلية إجباري'],['#1f7bd8','متطلب قسم إجباري'],['#0f2f6b','متطلب قسم اختياري'],['#17904c','منجزة']];legendItems.forEach(([color,label])=>{const item=node('span'),swatch=node('i');swatch.style.background=color;item.append(swatch,node('span',label));legendNode.append(item);});
        statsNode.append(hoursNode,groupsNode,resetNode);top.append(titleNode,statsNode,legendNode);
        const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('aria-hidden','true');const defs=document.createElementNS('http://www.w3.org/2000/svg','defs'),marker=document.createElementNS('http://www.w3.org/2000/svg','marker');marker.setAttribute('id','cis-tree-arrow');marker.setAttribute('viewBox','0 0 10 10');marker.setAttribute('refX','8');marker.setAttribute('refY','5');marker.setAttribute('markerWidth','6');marker.setAttribute('markerHeight','6');marker.setAttribute('orient','auto-start-reverse');const markerPath=document.createElementNS('http://www.w3.org/2000/svg','path');markerPath.setAttribute('d','M0 0L10 5L0 10z');markerPath.setAttribute('fill','context-stroke');marker.append(markerPath);defs.append(marker);const lineGroup=document.createElementNS('http://www.w3.org/2000/svg','g');svg.append(defs,lineGroup);canvas.append(svg);wrap.append(canvas);
        const posterBy=new Map(cisTreeCourses.map(item=>[item[0],item])),posterDone=new Set(cisTreeCourses.filter(item=>done.has(item[0])||rawDone.has(normalizePlanCode(item[1]))).map(item=>item[0])),colors={r:'#d71920',b:'#1f7bd8',e:'#0f2f6b'},W=140,H=54,totalHours=cisTreeCourses.filter(item=>item[6]==='core').reduce((sum,item)=>sum+item[3],0)+15;
        const completedHours=()=>[...posterDone].reduce((sum,id)=>sum+(posterBy.get(id)?.[3]||0),0),unlocked=item=>item[4].every(prereq=>prereq[0]==='#'?completedHours()>=Number(prereq.slice(1)):posterDone.has(prereq)),prereqText=item=>item[4].map(prereq=>prereq[0]==='#'?'إنجاز '+prereq.slice(1)+' ساعة':(posterBy.get(prereq)?.[1]||prereq)).join('، ');
        const makeCourse=(item,groupCard=false)=>{const isDone=posterDone.has(item[0]),available=isDone||unlocked(item),button=node('button','',{type:'button',class:'cis-tree-course '+item[5]+(isDone?' done':available?'':' lock'),'aria-pressed':String(isDone),'aria-label':item[1]+' — '+item[2],title:prereqText(item)?'يتطلب: '+prereqText(item):'اضغط لتحديد المادة كمُنجزة'});if(groupCard)button.style.position='relative';button.disabled=!available;const [code,num]=item[1].split(' '),key=node('div','',{class:'k'}),copy=node('div','',{class:'t'});key.append(node('span',code),node('span',num));copy.append(node('b',item[2]),node('small',item[3]+' ساعات'));button.append(key,copy);button.onclick=async()=>{if(button.disabled)return;if(posterDone.has(item[0]))posterDone.delete(item[0]);else posterDone.add(item[0]);renderTree();updateTree();treeStatus.textContent='جارٍ حفظ التحديد…';try{await plannerSave({op:'savePlan',major,completed:[...posterDone]});treeStatus.textContent='تم حفظ المواد المنجزة.';}catch{treeStatus.textContent='تعذّر حفظ التحديد.';}};return button;};
        const updateTree=()=>{const doneHours=completedHours(),percent=totalHours?Math.round(doneHours/totalHours*100):0;hoursNode.textContent='الساعات المنجزة: '+doneHours+' من '+totalHours;groupsNode.textContent=Object.keys(cisTreeGroups).map((group,index)=>'م'+(index+1)+': '+Math.min(cisTreeCourses.filter(item=>item[6]===group&&posterDone.has(item[0])).reduce((sum,item)=>sum+item[3],0),cisTreeGroups[group][1])+'/'+cisTreeGroups[group][1]).join('  ');titleNode.setAttribute('aria-label','نسبة الإنجاز '+percent+'%');};
        const drawLine=(source,target)=>{let d;if(target[8]>source[8]+H){const x1=source[7]+W/2,y1=source[8]+H,x2=target[7]+W/2,y2=target[8],m=target[8]-12;d=`M${x1} ${y1}V${m}H${x2}V${y2-2}`;}else{const right=target[7]>source[7],x1=right?source[7]+W:source[7],x2=right?target[7]:target[7]+W;d=`M${x1} ${source[8]+H/2}H${(x1+x2)/2}V${target[8]+H/2}H${x2+(right?-2:2)}`;}const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('class','cis-tree-line');path.setAttribute('d',d);path.setAttribute('fill','none');path.setAttribute('stroke-width','3');path.setAttribute('stroke',posterDone.has(source[0])?'#17904c':colors[source[5]]);path.setAttribute('marker-end','url(#cis-tree-arrow)');lineGroup.append(path);};
        const renderTree=()=>{canvas.querySelectorAll('.cis-tree-course').forEach(element=>element.remove());lineGroup.replaceChildren();for(const item of cisTreeCourses.filter(course=>course[6]==='core')){const button=makeCourse(item);button.style.left=item[7]+'px';button.style.top=item[8]+'px';canvas.append(button);item[4].forEach(prereq=>{const source=posterBy.get(prereq);if(source&&source[6]==='core')drawLine(source,item);});}groupsNodeWrap.replaceChildren();for(const group of Object.keys(cisTreeGroups)){const section=node('section','',{class:'cis-tree-group'}),headingNode=node('h3',cisTreeGroups[group][0]+' · منجز '+cisTreeCourses.filter(item=>item[6]===group&&posterDone.has(item[0])).reduce((sum,item)=>sum+item[3],0)),list=node('div','',{class:'list'});cisTreeCourses.filter(item=>item[6]===group).forEach(item=>list.append(makeCourse(item,true)));section.append(headingNode,list);groupsNodeWrap.append(section);}};
        resetNode.onclick=async()=>{resetNode.disabled=true;treeStatus.textContent='جارٍ مسح التحديد…';posterDone.clear();try{await plannerSave({op:'savePlan',major,completed:[]});treeStatus.textContent='تم بدء الخطة من جديد.';renderTree();updateTree();}catch{treeStatus.textContent='تعذّر مسح التحديد.';}finally{resetNode.disabled=false;}};
        const fitTree=()=>{const width=wrap.clientWidth-16;canvas.style.zoom=Math.max(.6,Math.min(1,width/1450));};
        page.append(top,wrap,groupsNodeWrap,treeStatus);interactiveBody.replaceChildren(page);renderTree();updateTree();fitTree();window.addEventListener('resize',fitTree);return;
      }
      const groupValues=Object.values(curriculum.groups),allHours=groupValues.some(group=>group.limit>0)?courses.filter(course=>course.group==='core').reduce((sum,course)=>sum+course.hours,0)+groupValues.reduce((sum,group)=>sum+group.limit,0):courses.reduce((sum,course)=>sum+course.hours,0);
      const hoursDone=()=>[...done].reduce((sum,id)=>sum+(byId.get(id)?.hours||0),0);
      const canUnlock=course=>course.prereqs.every(prereq=>prereq.startsWith('#')?hoursDone()>=Number(prereq.slice(1)):(!byId.has(prereq)||done.has(prereq)));
      heading.hidden=true;note.hidden=true;actions.hidden=true;progress.hidden=true;shell.hidden=true;
      const page=node('div','',{class:'cis-plan-page',dir:'rtl'}),header=node('header'),mainArea=node('main'),pageTitle=node('h1','الخطة الشجرية لتخصص '+major+'/2025');
      const bar=node('div','',{class:'cis-plan-bar'}),barFill=node('i');bar.append(barFill);
      const stats=node('div','',{class:'cis-plan-stats'}),hoursStat=node('span'),materialsStat=node('span'),reset=node('button','ابدأ من جديد',{type:'button'}),official=node('a','الخطة الرسمية',{href:plan.url,target:'_blank',rel:'noopener'});
      stats.append(hoursStat,materialsStat,official,reset);header.append(pageTitle,bar,stats);
      const legend=node('p','اضغط على المادة التي أنجزتها لتحديدها. المواد الباهتة متطلباتها لم تكتمل بعد. الأحمر متطلب كلية، والأزرق متطلب قسم، والأخضر مادة منجزة.',{class:'cis-plan-legend'});
      const pageApp=node('div','',{class:'cis-plan-app'}),pageStatus=node('p','',{class:'cis-plan-status','role':'status','aria-live':'polite'});mainArea.append(legend,pageApp,pageStatus);page.append(header,mainArea);interactiveBody.replaceChildren(page);
      const update=()=>{
        const doneHours=hoursDone(),percent=allHours?Math.round(Math.min(100,doneHours/allHours*100)):0;
        barFill.style.width=percent+'%';hoursStat.textContent=`الساعات المنجزة: ${doneHours} من ${allHours}`;materialsStat.textContent=`نسبة الإنجاز: ${percent}% · المواد: ${done.size} من ${courses.length}`;
      };
      reset.onclick=async()=>{
        reset.disabled=true;pageStatus.textContent='جارٍ مسح التحديد…';
        try{await plannerSave({op:'savePlan',major,completed:[]});pageStatus.textContent='تم بدء الخطة من جديد.';await showInteractive();}
        catch{pageStatus.textContent='تعذّر مسح التحديد.';}
        finally{reset.disabled=false;}
      };
      const render=()=>{
        pageApp.replaceChildren();
        for(const [groupId,group] of Object.entries(curriculum.groups)){
          const groupTitle=node('h2','',{class:'cis-plan-group-title'}),groupDone=[...done].filter(id=>byId.get(id)?.group===groupId),groupHours=groupDone.reduce((sum,id)=>sum+(byId.get(id)?.hours||0),0),groupCourses=courses.filter(course=>course.group===groupId);
          groupTitle.append(node('span',group.label));
          groupTitle.append(node('small',group.limit?`اختر ${group.limit} ساعات · منجز ${Math.min(groupHours,group.limit)}`:`منجز ${groupDone.length} من ${groupCourses.length}`));pageApp.append(groupTitle);
          const grid=node('div','',{class:'cis-plan-grid'});
          groupCourses.forEach(course=>{
            const isDone=done.has(course.id),available=isDone||canUnlock(course),prereqText=course.prereqs.map(prereq=>prereq.startsWith('#')?'إنجاز '+prereq.slice(1)+' ساعة':(byId.get(prereq)?.code||prereq)).join('، '),button=node('button','',{type:'button',class:'cis-card '+(course.collegeReq?'required ':'')+(isDone?'done':available?'':'locked'),'aria-pressed':String(isDone),'aria-label':course.code+' — '+course.name,title:prereqText?'المتطلبات السابقة: '+prereqText:'اضغط لتحديد المادة كمُنجزة'});
            button.disabled=!available;button.append(node('span',course.code,{class:'cis-card-code'}),node('span','',{class:'cis-card-copy'}));
            button.lastChild.append(node('b',course.name),node('span',course.hours+' ساعات'+(prereqText?' · يتطلب: '+prereqText:'')));
            button.onclick=async()=>{if(button.disabled)return;if(done.has(course.id))done.delete(course.id);else done.add(course.id);render();update();pageStatus.textContent='جارٍ حفظ التحديد…';try{await plannerSave({op:'savePlan',major,completed:[...done]});pageStatus.textContent='تم حفظ المواد المنجزة.';}catch{pageStatus.textContent='تعذّر حفظ التحديد.';}};
            grid.append(button);
          });
          pageApp.append(grid);
        }
        update();
      };
      render();
    };
    const show=async()=>{
      await showInteractive();
      return;
      /* Legacy SVG renderer retained below for rollback compatibility. */
      const sequence=++request;
      const plan=officialPlans[select.value];
      const map=treePlans[select.value]||treePlans.DA;
      heading.textContent=plan.label+' · الخطة الرسمية '+plan.year;
      open.href=plan.url;
      status.textContent='';status.dataset.error='false';
      let data;
      try{data=await plannerRequest();}catch{data={plan:null};}
      if(sequence!==request)return;
      const saved=data.plan?.major===select.value?new Set(data.plan.completed||[]):new Set();
      board.classList.remove('poster-mode');board.style.width='';board.style.height='';board.replaceChildren(svg,brand,title,legend);
      const all=map.columns.flatMap(([,items])=>items);
      // Older builds stored image-region ids (poster:0, poster:1, ...).
      // Ignore those ids safely when opening the new coded plan and only keep
      // completed course codes that still exist in the selected curriculum.
      const validCodes=new Set(all.map(item=>item.code));
      for(const id of [...saved])if(!validCodes.has(id))saved.delete(id);
      const refreshProgress=()=>updateProgress(saved.size,all.length);
      lineGroup.replaceChildren();
      title.textContent='الخطة الشجرية لتخصص الـ '+select.value+'/2025';
      const x=[135,465,805,1150],points=new Map(),buttons=[];
      map.columns.forEach(([label,items],stage)=>{
        const columnLabel=node('div',label,{class:'plan-column-label'});columnLabel.style.left=x[stage]+'px';board.append(columnLabel);
        const step=Math.min(82,700/Math.max(1,items.length-1)),start=170+(700-(items.length-1)*step)/2;
        items.forEach((item,index)=>{
          const y=start+index*step;points.set(item.code,{x:x[stage],y,stage});
          const done=saved.has(item.code),button=node('button','',{type:'button',class:'plan-node plan-course '+(stage===3?'plan-elective':'plan-required'),'data-done':String(done),'aria-pressed':String(done),'aria-label':item.code+' — '+item.name,title:item.prereq?'المتطلب السابق: '+item.prereq:'اضغط لتحديد المادة كمُنجزة'});
          button.style.left=x[stage]+'px';button.style.top=y+'px';
          button.append(node('strong',item.code),node('span',item.name),node('small',(item.hours||(/مختبر|lab/i.test(item.name)?1:3))+' ساعات'+(item.prereq?' · سابق: '+item.prereq:'')));
          button.onclick=async()=>{
            if(button.disabled)return;
            if(saved.has(item.code))saved.delete(item.code);else saved.add(item.code);
            button.dataset.done=String(saved.has(item.code));button.setAttribute('aria-pressed',String(saved.has(item.code)));refreshProgress();
            button.disabled=true;status.textContent='جارٍ حفظ التحديد…';
            try{await plannerSave({op:'savePlan',major:select.value,completed:[...saved]});status.textContent='تم حفظ المواد المنجزة.';}
            catch{status.dataset.error='true';status.textContent='تعذّر حفظ التحديد.';}
            finally{button.disabled=false;}
          };
          buttons.push(button);board.append(button);
        });
      });
      [300,635,975].forEach(left=>{const divider=node('div','',{class:'plan-divider'});divider.style.left=left+'px';board.append(divider);});
      const codePattern=/[A-Z]{2,5}\s?\d{3}[A-Z]?/g;
      map.columns.forEach(([label,items],stage)=>items.forEach((item,index)=>{
        if(stage===0)return;
        const target=points.get(item.code),dependencies=[...(item.prereq||'').matchAll(codePattern)].map(match=>match[0].replace(/\s+/g,' ').trim());
        let linked=false;
        dependencies.forEach(code=>{const source=points.get(code);if(source&&source.x<target.x){drawConnection(source,target,stage>=2?'red':'blue');linked=true;}});
        if(!linked){const previous=map.columns[stage-1][1],source=points.get(previous[Math.min(index,previous.length-1)]?.code);if(source)drawConnection(source,target,stage>=2?'red':'blue');}
      }));
      refreshProgress();
    };
    select.onchange=()=>{plannerCache=null;show();};show();pane.append(box);
  });
  tab('faculty','دليل المدرسين',()=>{
    clearPlannerTimer();const list=node('div','',{class:'grid'});faculty.forEach(person=>{
      const card=node('article','',{class:'subject-card faculty-card'});
      const displayName=person.fullName||person.name;
      if(person.image){card.append(node('img','',{src:person.image,alt:displayName,loading:'lazy'}));}
      card.append(node('strong',displayName));
      const title=[person.title,person.department].filter(Boolean).join(' · ');
      if(title)card.append(node('span',title,{class:'faculty-meta'}));
      const area=person.sub||person.specialization;
      if(area)card.append(node('span',area,{class:'faculty-meta'}));
      const contact=node('div','',{class:'faculty-contact'});
      if(person.email)contact.append(node('a',person.email,{href:'mailto:'+person.email}));
      if(person.office)contact.append(node('small','المكتب: '+person.office));
      const phone=[person.phone,person.extension].filter(Boolean).join(' · ');
      if(phone)contact.append(node('small',phone));
      if(person.profile)contact.append(node('a','الملف الكامل',{href:person.profile,target:'_blank',rel:'noopener'}));
      card.append(contact);list.append(card);
    });pane.append(list);
  });
  tab('summaries','ملخصات المحاضرات',async()=>{
    const content=node('div','جارٍ تحميل الملخصات…');pane.append(content);
    try{
      const {items}=await community({action:'summaries'});
      if(activePanel!=='summaries'||!content.isConnected)return;
      content.replaceChildren();
      if(!items.length)content.append(node('p','لا توجد ملخصات منشورة حاليًا.',{class:'muted'}));
      for(const item of items){
        const line=node('div','',{class:'admin-row'});
        const download=c.button('تحميل PDF',async()=>{
          download.disabled=true;
          try{
            const response=await community({action:'summaryFile',id:item.id});
            const url=URL.createObjectURL(new Blob([decode(response.content)],{type:'application/pdf'}));
            const a=node('a','',{href:url,download:item.title+'.pdf'});document.body.append(a);a.click();a.remove();
            setTimeout(()=>URL.revokeObjectURL(url),2000);
          }catch(error){line.append(node('p',error.message,{class:'status','data-error':'true'}));}
          finally{download.disabled=false;}
        });
        line.append(node('span',item.title+(item.subjectName?' · '+item.subjectName:(names.has(item.subject)?' · '+names.get(item.subject):''))),download);content.append(line);
      }
    }catch{content.textContent='تعذّر تحميل الملخصات.';}
  });
  tab('requests','طلب مادة أو سنة',()=>{
    const draft=c.form(pane,'إرسال الطلب',async values=>{
      await community({action:'request',title:values.get('title'),year:values.get('year')});return 'وصل طلبك لصاحب الموقع.';
    });
    c.field(draft.form,'اسم المادة','title','input',{required:'',maxlength:'120'});
    c.field(draft.form,'السنة المطلوبة (اختياري)','year','input',{inputmode:'numeric',pattern:'(19|20)[0-9]{2}',maxlength:'4'});
    draft.finish();
  });
  tab('contact','تواصل مع صاحب الموقع',()=>{
    const draft=c.form(pane,'إرسال الرسالة',async values=>{
      await community({action:'contact',title:values.get('title'),body:values.get('body')});return 'تم إرسال رسالتك إلى صاحب الموقع.';
    });
    c.field(draft.form,'عنوان الاقتراح أو الشكوى','title','input',{required:'',maxlength:'120'});
    c.field(draft.form,'الرسالة','body','textarea',{required:'',rows:'4',maxlength:'1500'});draft.finish();
  });
}
export function examConversation({pane,community,node,exam}){
  const c=controls(node), title=node('h3','الحلول والنقاش'), comments=node('div');
  pane.append(title,comments);
  let page=0, generation=0;
  async function refresh(){
    const request=++generation;
    comments.textContent='جارٍ تحميل النقاش…';
    try{
      const {items}=await community({action:'discussion',exam,page});
      if(request!==generation)return;
      comments.replaceChildren();
      if(!items.length)comments.append(node('p','لا توجد مشاركات على هذه الصورة.',{class:'muted'}));
      for(const item of items){
        const card=node('article','',{class:'discussion-item'});
        card.append(node('strong',item.authorName),node('p',item.body),node('small',formatDate(item.createdAt),{class:'muted'}));
        comments.append(card);
      }
    }catch{if(request===generation)comments.textContent='تعذّر تحميل النقاش.';}
  }
  const add=c.form(pane,'نشر المشاركة',async data=>{
    const target=page;
    await community({action:'comment',exam,page:target,body:data.get('body')});
    if(page===target)await refresh();
    return 'تم نشر المشاركة.';
  });
  c.field(add.form,'اكتب حلًا أو تعليقًا','body','textarea',{required:'',maxlength:'1500',rows:'3'});
  add.finish();
  const details=node('details');details.append(node('summary','الإبلاغ عن خطأ'));pane.append(details);
  const report=c.form(details,'إرسال البلاغ',async data=>{
    await community({action:'report',exam,page,kind:data.get('kind'),body:data.get('body')});
    return 'وصل البلاغ لصاحب الموقع.';
  });
  c.select(report.form,'نوع المشكلة','kind',[['image','خطأ في الصورة'],['solution','خطأ في الحل']]);
  c.field(report.form,'وصف المشكلة','body','textarea',{required:'',maxlength:'1500',rows:'3'});report.finish();
  return index=>{page=index;title.textContent='الحلول والنقاش · صورة '+(index+1);add.form.reset();report.form.reset();refresh();};
}
