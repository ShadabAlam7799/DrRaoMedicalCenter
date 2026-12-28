import {
  Atom, Brain, CircleDot, Dna, HeartPulse, Layers, Microscope, Network,
  ScanFace, ShieldCheck, Stethoscope, Droplets, Wind, Activity, FlaskConical,
} from 'lucide-react'
import doctor from './images/dr-rao.jpg'
import portrait from './images/portrait.jpg'
import neurons from './images/neurons.jpg'
import microscope from './images/microscope.jpg'
import consultation from './images/consultation.jpg'
import dna from './images/dna.jpg'

// The three public sites list the same Indiranagar office. Their demo intakes stay separate.
export const office = {
  map: 'https://maps.app.goo.gl/ju1BoheFc5RDukAR6',
  phone: '+91 94835 38500',
  email: 'drraocenter@gmail.com',
}

const center = 'https://drraocenter.com/'
const foundation = 'https://bangalorestemcellfoundation.com/en/'
const cellDNA = 'https://celldnaindia.com/'

export const pages = {
  'dr-rao': (t) => ({
    name: t('Dr Rao Medical Center', 'مركز الدكتور راو الطبي'),
    icon: HeartPulse,
    website: center,
    hero: doctor,
    heroAlt: t('Dr V. Rao at his desk', 'الدكتور في راو في مكتبه'),
    headline: t('Neurology &', 'طب الأعصاب'),
    emphasis: t('rehabilitation', 'وإعادة التأهيل'),
    intro: t(
      'Dr V. Rao and his team in Indiranagar, Bengaluru, offer consultations in neurological rehabilitation, general medicine and diabetes care.',
      'يقدّم الدكتور في راو وفريقه في إنديراناغار ببنغالورو استشارات في التأهيل العصبي والطب العام ورعاية مرضى السكري.',
    ),
    action: t('Request a consultation', 'طلب استشارة'),
    topicsTitle: t('Clinical specialties', 'التخصصات الطبية'),
    topics: [
      [Brain, t('Neurorehabilitation', 'التأهيل العصبي'), t(
        'Discuss movement, balance and everyday activities after a stroke or a brain or spinal injury. The center also sees people with Parkinson’s disease.',
        'ناقشوا الحركة والتوازن والأنشطة اليومية بعد السكتة الدماغية أو إصابات الدماغ أو العمود الفقري. ويستقبل المركز أيضًا المصابين بمرض باركنسون.',
      )],
      [ScanFace, t('Headache & migraine', 'الصداع والشقيقة'), t(
        'Ask about an assessment for recurring headaches or migraine. A consultation is a chance to review patterns, triggers and how symptoms affect daily life.',
        'يمكنكم الاستفسار عن تقييم الصداع المتكرر أو الشقيقة. تتيح الاستشارة مناقشة نمط الصداع ومحفزاته وتأثيره على الحياة اليومية.',
      )],
      [Stethoscope, t('General medicine & diabetes', 'الطب العام والسكري'), t(
        'Ask the team about a general medical review or follow-up for diabetes, including questions about blood sugar and ongoing care.',
        'اسألوا الفريق عن الفحص الطبي العام أو متابعة مرض السكري، بما في ذلك أسئلتكم عن سكر الدم والرعاية المستمرة.',
      )],
      [Activity, t('Hormone health', 'صحة الهرمونات'), t(
        'The center lists consultations for thyroid concerns, menopause and low testosterone. Ask which specialist can review your questions.',
        'تشمل استشارات المركز اضطرابات الغدة الدرقية وانقطاع الطمث وانخفاض هرمون التستوستيرون. استفسروا عن الاختصاصي المناسب لأسئلتكم.',
      )],
      [Wind, t('Hyperbaric oxygen', 'الأكسجين عالي الضغط'), t(
        'Hyperbaric oxygen therapy involves breathing oxygen in a pressurised chamber. Ask a clinician about the medical indications, risks and safety checks.',
        'يعتمد العلاج بالأكسجين عالي الضغط على تنفّس الأكسجين داخل حجرة مضغوطة. اسألوا الطبيب عن دواعي الاستخدام والمخاطر وفحوص السلامة.',
      )],
      [FlaskConical, t('Regenerative medicine', 'الطب التجديدي'), t(
        'The center works with Bangalore Stem Cell Foundation. A consultation can help distinguish established medical uses of stem cells from areas still under study.',
        'يتعاون المركز مع مؤسسة بنغالور للخلايا الجذعية. يمكن للطبيب توضيح الفرق بين الاستخدامات الطبية المثبتة للخلايا الجذعية والمجالات التي ما زالت قيد الدراسة.',
      )],
    ],
    aboutLabel: t('Meet Dr Rao', 'تعرّفوا على الدكتور راو'),
    aboutTitle: t('Dr V. Rao', 'الدكتور في راو'),
    aboutImage: portrait,
    aboutAlt: t('Dr V. Rao at the medical center', 'الدكتور في راو في المركز الطبي'),
    aboutText: t(
      'Dr Rao leads the multidisciplinary center in Bengaluru. His work spans general medicine, neurological rehabilitation and an interest in regenerative medicine.',
      'يدير الدكتور راو المركز متعدد التخصصات في بنغالورو. يشمل عمله الطب العام والتأهيل العصبي، وله اهتمام بالطب التجديدي.',
    ),
    highlights: [
      t('MBBS, Bangalore Medical College, 1998', 'بكالوريوس الطب والجراحة من كلية بنغالور الطبية عام ١٩٩٨'),
      t('Postgraduate training in critical care at Manipal Academy of Higher Education', 'دراسات عليا في طب العناية الحرجة بأكاديمية مانيبال للتعليم العالي'),
      t('Diabetology studies at Annamalai University', 'دراسة طب السكري في جامعة أنامالاي'),
    ],
    reference: [t('Read the full profile', 'قراءة السيرة الكاملة'), center + 'why-dr-rao/'],
    questions: [
      [t('How do I plan a visit from abroad?', 'كيف أخطط لزيارة من خارج الهند؟'), t(
        'Contact the center to confirm the specialty, appointment time, fees and language support before booking travel. The office is opposite the BDA Complex, near the Indiranagar RTO office.',
        'تواصلوا مع المركز لتأكيد التخصص ووقت الموعد والرسوم واللغة المتاحة قبل حجز السفر. يقع المركز مقابل مجمّع BDA بالقرب من مكتب النقل RTO في إنديراناغار.',
      )],
      [t('What information should I prepare?', 'ما المعلومات التي ينبغي تحضيرها؟'), t(
        'Have your preferred dates, language and the specialty you want to discuss ready. Ask the coordinator how to share any records securely. Please keep medical details out of this form.',
        'جهّزوا التواريخ المفضلة واللغة والتخصص المطلوب. اسألوا المنسق عن طريقة آمنة لمشاركة الملفات، وتجنبوا إدخال أي تفاصيل طبية في هذا النموذج.',
      )],
      [t('Who can answer questions about stem cell treatments?', 'من يجيب عن أسئلة العلاج بالخلايا الجذعية؟'), t(
        'A clinician can discuss the evidence, regulatory status, risks and alternatives for a specific condition. A listing on a website does not establish that a treatment is approved or suitable for you.',
        'يمكن للطبيب مناقشة الأدلة والوضع التنظيمي والمخاطر والبدائل لحالة محددة. ذكر العلاج على الموقع لا يعني أنه معتمد أو مناسب لحالتكم.',
      )],
    ],
    enquiryNote: t(
      'Choose a consultation to discuss scheduling. A request does not confirm an appointment.',
      'اختاروا الاستشارة لمناقشة المواعيد. إرسال الطلب لا يعني تأكيد الموعد.',
    ),
  }),

  bscf: (t) => ({
    name: t('Bangalore Stem Cell Foundation', 'مؤسسة بنغالور للخلايا الجذعية'),
    icon: Microscope,
    website: foundation,
    hero: neurons,
    heroAlt: t('Illustration of branching nerve cells', 'رسم توضيحي لتفرعات الخلايا العصبية'),
    headline: t('Stem cell science', 'الخلايا الجذعية'),
    emphasis: t('& research', 'وأبحاثها'),
    intro: t(
      'Explore stem cell biology and its role in regenerative medicine. Connect with the Foundation in Bengaluru about scientific education and institutional research.',
      'تعرّفوا على بيولوجيا الخلايا الجذعية ودورها في الطب التجديدي. تواصلوا مع المؤسسة في بنغالورو لمناقشة التعليم العلمي والبحث المؤسسي.',
    ),
    action: t('Start a research enquiry', 'إرسال استفسار بحثي'),
    topicsTitle: t('Types of stem cells', 'أنواع الخلايا الجذعية'),
    topics: [
      [CircleDot, t('Embryonic stem cells', 'الخلايا الجذعية الجنينية'), t(
        'These cells can develop into many different cell types. Researchers study them to understand the earliest stages of human development.',
        'تستطيع هذه الخلايا أن تتطور إلى أنواع عديدة من الخلايا. يدرسها الباحثون لفهم المراحل المبكرة من نمو الإنسان.',
      )],
      [Layers, t('Adult stem cells', 'الخلايا الجذعية البالغة'), t(
        'Adult stem cells help maintain particular tissues. Blood-forming stem cells in bone marrow, for example, produce different kinds of blood cells.',
        'تساعد الخلايا الجذعية البالغة في تجديد أنسجة محددة. فمثلًا، تنتج الخلايا الجذعية المكوّنة للدم في نخاع العظم أنواعًا مختلفة من خلايا الدم.',
      )],
      [Atom, t('Induced pluripotent cells', 'الخلايا المحفّزة متعددة القدرات'), t(
        'Also called iPSCs, these are mature cells returned to a stem cell-like state. They give scientists a way to study how different tissues develop.',
        'تُعرف أيضًا باسم iPSCs، وهي خلايا ناضجة أُعيدت إلى حالة شبيهة بالخلايا الجذعية. تتيح للعلماء دراسة كيفية نمو الأنسجة المختلفة.',
      )],
    ],
    aboutLabel: t('About the Foundation', 'عن المؤسسة'),
    aboutTitle: t('From cell biology to medicine', 'من بيولوجيا الخلايا إلى الطب'),
    aboutImage: microscope,
    aboutAlt: t('A sample under a microscope', 'عيّنة تحت المجهر'),
    aboutText: t(
      'The Foundation works with Dr Rao Medical Center in Bengaluru. Its educational material brings together perspectives from doctors, scientists and clinical research teams.',
      'تتعاون المؤسسة مع مركز الدكتور راو الطبي في بنغالورو. تجمع موادها التعليمية وجهات نظر الأطباء والعلماء وفرق الأبحاث السريرية.',
    ),
    highlights: [
      t('Nerve cells in conditions such as Parkinson’s and Alzheimer’s', 'الخلايا العصبية في أمراض مثل باركنسون وألزهايمر'),
      t('Pancreatic cells and diabetes research', 'خلايا البنكرياس وأبحاث السكري'),
      t('Tissue engineering and the study of joint and spinal conditions', 'هندسة الأنسجة ودراسة حالات المفاصل والعمود الفقري'),
    ],
    reference: [t('Read the Mayo Clinic stem cell guide', 'قراءة دليل مايو كلينك للخلايا الجذعية'), 'https://www.mayoclinic.org/tests-procedures/bone-marrow-transplant/in-depth/stem-cells/art-20048117'],
    questions: [
      [t('What makes a stem cell different?', 'ما الذي يميّز الخلايا الجذعية؟'), t(
        'A stem cell can make more cells like itself and give rise to specialised cells. The range of specialised cells it can produce depends on the type of stem cell.',
        'تستطيع الخلية الجذعية إنتاج خلايا تشبهها والتطور إلى خلايا متخصصة. وتختلف أنواع الخلايا المتخصصة التي يمكن أن تنتجها باختلاف نوع الخلية الجذعية.',
      )],
      [t('How can a university propose a collaboration?', 'كيف يمكن لجامعة اقتراح تعاون بحثي؟'), t(
        'Introduce your department and describe one research question. Indicate whether you would like to discuss a seminar, educational exchange or a potential research project.',
        'عرّفوا بقسمكم وقدّموا سؤالًا بحثيًا محددًا. وضّحوا إن كنتم ترغبون في مناقشة ندوة أو تبادل تعليمي أو مشروع بحثي محتمل.',
      )],
      [t('Does research mean a treatment is available?', 'هل يعني البحث أن العلاج متاح؟'), t(
        'Research can explore how a condition develops long before a treatment is established. Ask about published evidence and regulatory approval for the particular use being discussed.',
        'قد تتناول الأبحاث كيفية تطور حالة مرضية قبل إثبات فعالية أي علاج بوقت طويل. اسألوا عن الأدلة المنشورة والموافقات التنظيمية للاستخدام المقصود.',
      )],
      [t('Can the research team assess a medical case?', 'هل يمكن لفريق البحث تقييم حالة طبية؟'), t(
        'The research form is for scientific enquiries. Personal medical questions need a clinician. Contact the medical center directly to discuss a consultation and a secure way to share records.',
        'نموذج البحث مخصّص للاستفسارات العلمية. تتطلب الأسئلة الطبية الشخصية مراجعة طبيب. تواصلوا مباشرةً مع المركز الطبي لترتيب استشارة ومعرفة كيفية مشاركة الملفات بأمان.',
      )],
    ],
    enquiryNote: t(
      'Select Research and outline a scientific question or an educational exchange for the team to consider.',
      'اختاروا «بحث» واذكروا سؤالًا علميًا أو فكرة لتبادل تعليمي كي يدرسها الفريق.',
    ),
  }),

  celldna: (t) => ({
    name: t('CellDNA India', 'سيل دي إن إيه الهند'),
    icon: Dna,
    website: cellDNA,
    hero: consultation,
    heroAlt: t('Two visitors speaking with a doctor', 'زائران يتحدثان مع طبيب'),
    headline: t('Biotechnology', 'شراكات في'),
    emphasis: t('partnerships', 'التقنية الحيوية'),
    intro: t(
      'Explore the work of Bangalore Stem Cell Foundation and Dr Rao Medical Center in English or Arabic. Introduce your organisation to discuss a shared interest in regenerative medicine.',
      'اطّلعوا على عمل مؤسسة بنغالور للخلايا الجذعية ومركز الدكتور راو الطبي بالعربية أو الإنجليزية. عرّفوا بمؤسستكم لمناقشة الاهتمامات المشتركة في الطب التجديدي.',
    ),
    action: t('Discuss a partnership', 'مناقشة شراكة'),
    topicsTitle: t('Areas of shared interest', 'مجالات الاهتمام المشترك'),
    topics: [
      [Network, t('Neuroscience', 'علوم الأعصاب'), t(
        'The Arabic resources introduce nerve cells and neurological rehabilitation. A bilingual seminar could explore the distinction between research into nerve repair and clinical care.',
        'تعرّف الموارد العربية بالخلايا العصبية والتأهيل العصبي. يمكن لندوة ثنائية اللغة أن تناقش الفرق بين أبحاث ترميم الأعصاب والرعاية السريرية.',
      )],
      [Droplets, t('Diabetes & cell biology', 'السكري وبيولوجيا الخلايا'), t(
        'Topics include pancreatic cells, insulin production and the difference between type 1 and type 2 diabetes. Tell us which question your organisation is exploring.',
        'تشمل الموضوعات خلايا البنكرياس وإنتاج الإنسولين والفروق بين السكري من النوع الأول والثاني. أخبرونا بالسؤال الذي تبحثه مؤسستكم.',
      )],
      [ShieldCheck, t('Immunity & tissue health', 'المناعة وصحة الأنسجة'), t(
        'The Foundation discusses autoimmune conditions including lupus and rheumatoid arthritis. A proposed collaboration might explain the current limits of stem cell research in this field.',
        'تتناول المؤسسة أمراض المناعة الذاتية، ومنها الذئبة والتهاب المفاصل الروماتويدي. يمكن أن يتناول مقترح التعاون حدود أبحاث الخلايا الجذعية الحالية في هذا المجال.',
      )],
    ],
    aboutLabel: t('How to partner', 'خطوات الشراكة'),
    aboutTitle: t('Introduce your organisation', 'عرّفوا بمؤسستكم'),
    aboutImage: dna,
    aboutAlt: t('Illustration of a DNA double helix', 'رسم توضيحي للولب المزدوج للحمض النووي'),
    aboutText: t(
      'CellDNA India shares the Foundation’s resources with Arabic-speaking readers. For an institutional discussion, start with a short, non-confidential introduction.',
      'يتيح موقع سيل دي إن إيه الهند موارد المؤسسة للقرّاء الناطقين بالعربية. لبدء نقاش مؤسسي، قدّموا نبذة قصيرة لا تتضمن معلومات سرية.',
    ),
    highlights: [
      t('Your organisation, location and role', 'اسم مؤسستكم وموقعها ودوركم فيها'),
      t('The topic and the audience you hope to reach', 'الموضوع والجمهور الذي ترغبون في الوصول إليه'),
      t('A suggested next step, such as an introductory meeting', 'الخطوة التالية المقترحة، مثل عقد اجتماع تعريفي'),
    ],
    reference: [t('Explore the Arabic resources', 'تصفّح الموارد العربية'), cellDNA],
    questions: [
      [t('What can I explore on the Arabic website?', 'ما الموضوعات المتاحة على الموقع العربي؟'), t(
        'The site introduces stem cell biology, Dr Rao’s clinical background and services at the Bengaluru center, including hyperbaric oxygen and fertility care. Confirm availability and medical suitability directly with a clinician.',
        'يقدّم الموقع معلومات عن بيولوجيا الخلايا الجذعية وخبرة الدكتور راو وخدمات مركز بنغالورو، ومنها الأكسجين عالي الضغط ورعاية الخصوبة. تحقّقوا من توفر الخدمة ومدى ملاءمتها مع الطبيب مباشرةً.',
      )],
      [t('How is CellDNA India connected to the Foundation?', 'ما علاقة سيل دي إن إيه الهند بالمؤسسة؟'), t(
        'The Foundation links to CellDNA India for its Arabic materials. Both sites list Dr Rao Medical Center in Indiranagar as their Bengaluru contact.',
        'تحيل المؤسسة قرّاءها إلى سيل دي إن إيه الهند للاطلاع على المواد العربية. يورد الموقعان مركز الدكتور راو الطبي في إنديراناغار عنوانًا للتواصل في بنغالورو.',
      )],
      [t('Which enquiry type should I choose?', 'أي نوع من الاستفسارات أختار؟'), t(
        'Select Partnership for an organisational proposal, Research for a scientific question or Consultation for help arranging an appointment. Choosing a category does not authorise sharing with another organisation.',
        'اختاروا «شراكة» لمقترح مؤسسي أو «بحث» لسؤال علمي أو «استشارة» للمساعدة في ترتيب موعد. اختيار الفئة لا يمنح إذنًا بمشاركة البيانات مع مؤسسة أخرى.',
      )],
      [t('Can I send an introduction in Arabic?', 'هل يمكنني إرسال نبذة باللغة العربية؟'), t(
        'Yes. Switch to Arabic before submitting to record Arabic as your preferred language. Keep the first note brief and leave out medical records and confidential business documents.',
        'نعم، استخدموا النسخة العربية قبل الإرسال لتسجيل العربية لغةً مفضلة. اكتفوا بنبذة موجزة من دون سجلات طبية أو مستندات تجارية سرية.',
      )],
    ],
    enquiryNote: t(
      'Choose Partnership and share a brief outline of your proposed collaboration.',
      'اختاروا «شراكة» وأرسلوا نبذة موجزة عن التعاون المقترح.',
    ),
  }),
}
