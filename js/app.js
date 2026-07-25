import { INDIANA_STANDARDS_7TH } from './standards.js';
import { DEFAULT_UNITS } from './curriculum.js';
import { AudioReader } from './audio.js';

class DigitalTextbookApp {
  constructor() {
    this.units = DEFAULT_UNITS;
    this.standards = INDIANA_STANDARDS_7TH;
    this.audioReader = new AudioReader();

    this.activeTab = "home"; // 'home', 'units', 'standards'
    this.activeChapterId = "ch-1-1";

    this.initDOM();
    this.bindEvents();
    this.renderSidebar();
    this.renderMainContent();
  }

  initDOM() {
    this.sidebarNavContent = document.getElementById("sidebar-nav-content");
    this.mainViewport = document.getElementById("main-content-viewport");
    this.toolbarTitle = document.getElementById("toolbar-title");
    
    this.tabHomeBtn = document.getElementById("tab-home-btn");
    this.tabUnitsBtn = document.getElementById("tab-units-btn");
    this.tabGlossaryBtn = document.getElementById("tab-glossary-btn");
    this.tabStandardsBtn = document.getElementById("tab-standards-btn");
    
    this.toggleSidebarBtn = document.getElementById("toggle-sidebar-btn");
    this.sidebar = document.getElementById("sidebar");
  }

  bindEvents() {
    // Nav Tabs
    this.tabHomeBtn.addEventListener("click", () => this.switchTab("home"));
    this.tabUnitsBtn.addEventListener("click", () => this.switchTab("units"));
    this.tabGlossaryBtn.addEventListener("click", () => this.switchTab("glossary"));
    this.tabStandardsBtn.addEventListener("click", () => this.switchTab("standards"));

    // Theme Switcher
    document.querySelectorAll(".theme-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const theme = e.target.getAttribute("data-theme");
        document.body.className = `theme-${theme}`;
        document.querySelectorAll(".theme-btn").forEach(b => b.classList.remove("active"));
        e.target.classList.add("active");
      });
    });

    // Toggle Sidebar
    this.toggleSidebarBtn.addEventListener("click", () => {
      this.sidebar.classList.toggle("collapsed");
    });
  }

  switchTab(tabName) {
    this.activeTab = tabName;
    [this.tabHomeBtn, this.tabUnitsBtn, this.tabGlossaryBtn, this.tabStandardsBtn].forEach(btn => btn.classList.remove("active"));
    
    if (tabName === "home") this.tabHomeBtn.classList.add("active");
    if (tabName === "units") this.tabUnitsBtn.classList.add("active");
    if (tabName === "glossary") this.tabGlossaryBtn.classList.add("active");
    if (tabName === "standards") this.tabStandardsBtn.classList.add("active");

    this.renderSidebar();
    this.renderMainContent();
  }

  renderSidebar() {
    if (this.activeTab === "home") {
      this.sidebarNavContent.innerHTML = `
        <div style="padding: 1.5rem 1rem; text-align: center;">
          <h4 style="font-size: 1.1rem; color: #f8fafc; font-family: var(--font-heading); margin-bottom: 0.75rem;">Welcome!</h4>
          <p style="font-size: 0.85rem; color: #94a3b8; line-height: 1.5;">
            Select the "Units" tab above to open the curriculum and begin reading.
          </p>
        </div>
      `;
    } else if (this.activeTab === "units") {
      this.sidebarNavContent.innerHTML = this.generateUnitsSidebarHTML();
      this.bindSidebarEvents();
    } else if (this.activeTab === "glossary") {
      this.sidebarNavContent.innerHTML = `
        <div style="padding: 1rem 0;">
          <h4 style="font-size: 0.9rem; color: #f1f5f9; font-family: var(--font-heading); margin-bottom: 0.5rem;">📖 Full Glossary</h4>
          <p style="font-size: 0.8rem; color: #94a3b8; line-height: 1.5;">
            An alphabetical list of all vocabulary terms used across all units. Use the main window to browse definitions.
          </p>
        </div>
      `;
    } else if (this.activeTab === "standards") {
      this.sidebarNavContent.innerHTML = this.generateStandardsSidebarHTML();
    }
  }

  generateUnitsSidebarHTML() {
    return this.units.map(unit => {
      const hasActiveChapter = unit.chapters.some(ch => ch.id === this.activeChapterId);
      return `
        <div class="unit-group">
          <button class="unit-title-btn" data-unit-id="${unit.id}">
            <span><span class="unit-icon">${unit.icon}</span> Unit ${unit.unitNumber}: ${unit.title}</span>
            <span class="accordion-indicator" style="font-size: 0.75rem;">${hasActiveChapter ? '▼' : '▶'}</span>
          </button>
          <ul class="chapter-list ${hasActiveChapter ? 'open' : ''}" id="chapter-list-${unit.id}">
            ${unit.chapters.map(ch => `
              <li>
                <button class="chapter-item-btn ${ch.id === this.activeChapterId ? 'active' : ''}" data-chapter-id="${ch.id}">
                  📄 ${ch.title}
                </button>
              </li>
            `).map(item => item).join("")}
          </ul>
        </div>
      `;
    }).join("");
  }

  generateStandardsSidebarHTML() {
    const categories = ["History", "Civics & Government", "Geography", "Economics"];
    return `
      <div style="padding: 0.5rem 0;">
        <p style="font-size: 0.8rem; color: #94a3b8; margin-bottom: 1rem;">
          Click any standard to view aligned textbook chapters and curriculum requirements.
        </p>
        ${categories.map(cat => {
          const stds = this.standards.filter(s => s.category === cat);
          return `
            <div style="margin-bottom: 1rem;">
              <h4 style="font-size: 0.85rem; color: #cbd5e1; font-family: var(--font-heading); margin-bottom: 0.5rem;">${cat}</h4>
              <div style="display: flex; flex-direction: column; gap: 0.35rem;">
                ${stds.map(s => `
                  <button class="chapter-item-btn" style="font-size: 0.8rem;" data-std-code="${s.code}">
                    🎯 <strong>${s.code}</strong> - ${s.title}
                  </button>
                `).join("")}
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `;
  }


  bindSidebarEvents() {
    // Handle clicking a chapter
    this.sidebarNavContent.querySelectorAll(".chapter-item-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const chapterId = e.currentTarget.getAttribute("data-chapter-id");
        if (chapterId) {
          this.activeChapterId = chapterId;
          this.switchTab("units");
        }
      });
    });

    // Handle clicking a unit title (accordion toggle)
    this.sidebarNavContent.querySelectorAll(".unit-title-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const unitId = e.currentTarget.getAttribute("data-unit-id");
        const chapterList = document.getElementById(`chapter-list-${unitId}`);
        const indicator = e.currentTarget.querySelector(".accordion-indicator");
        
        if (chapterList) {
          chapterList.classList.toggle("open");
          if (indicator) {
            indicator.innerText = chapterList.classList.contains("open") ? '▼' : '▶';
          }
        }
      });
    });
  }

  renderMainContent() {
    if (this.activeTab === "home") {
      this.renderHomeView();
    } else if (this.activeTab === "units") {
      this.renderReaderView();
    } else if (this.activeTab === "glossary") {
      this.renderGlossaryView();
    } else if (this.activeTab === "standards") {
      this.renderStandardsView();
    }
  }

  renderHomeView() {
    this.toolbarTitle.innerText = "Welcome to Indiana 7th Grade Social Studies";
    
    this.mainViewport.innerHTML = `
      <div style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; background: url('assets/images/textbook_cover.jpg') center/cover no-repeat; position: relative;">
        
        <div style="position: absolute; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.5); backdrop-filter: blur(2px);"></div>

        <div style="position: relative; z-index: 10; text-align: center; color: white; max-width: 800px; padding: 4rem; background: rgba(15, 23, 42, 0.85); border: 1px solid rgba(255,255,255,0.15); border-radius: 20px; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5); backdrop-filter: blur(10px);">
          
          <div style="display: inline-block; background: var(--brand-primary); padding: 0.5rem 1.5rem; border-radius: 50px; font-family: var(--font-heading); font-size: 0.9rem; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; margin-bottom: 1.5rem; box-shadow: 0 4px 6px rgba(0,0,0,0.3);">
            Indiana Grade 7 Curriculum
          </div>
          
          <h1 style="font-family: var(--font-heading); font-size: 4rem; font-weight: 800; line-height: 1.1; margin-bottom: 1.5rem; text-shadow: 0 4px 10px rgba(0,0,0,0.5);">
            World History &<br>Geography
          </h1>
          
          <p style="font-family: var(--font-body); font-size: 1.25rem; color: #e2e8f0; margin-bottom: 3rem; line-height: 1.6; max-width: 600px; margin-left: auto; margin-right: auto;">
            Embark on a journey through time and across continents. Discover ancient empires, explore global cultures, and understand the modern interconnected world.
          </p>

          <button onclick="window.app.switchTab('units')" style="background: var(--brand-accent); color: #000; border: none; padding: 1.25rem 3rem; font-size: 1.25rem; font-family: var(--font-heading); font-weight: 800; border-radius: 50px; cursor: pointer; box-shadow: 0 10px 15px -3px rgba(0,0,0,0.3); transition: all 0.2s ease;" onmouseover="this.style.transform='scale(1.05) translateY(-2px)'; this.style.backgroundColor='#fbbf24';" onmouseout="this.style.transform='scale(1) translateY(0)'; this.style.backgroundColor='var(--brand-accent)';">
            Begin Reading 🚀
          </button>

        </div>
      </div>
    `;
  }

  renderGlossaryView() {
    this.toolbarTitle.innerText = "📖 Comprehensive Glossary";
    
    // Extract all vocabulary terms dynamically
    const vocabMap = new Map();
    
    // Helper function to extract masterVocab from enhanceContentWithVocabHover
    // Instead of doing that, we can simply loop over all units and chapters since we defined them there!
    this.units.forEach(unit => {
      unit.chapters.forEach(chapter => {
        if (chapter.vocabulary && Array.isArray(chapter.vocabulary)) {
          chapter.vocabulary.forEach(v => {
            if (v.term && v.definition) {
              vocabMap.set(v.term.trim().toLowerCase(), { term: v.term.trim(), def: v.definition.trim() });
            }
          });
        }
      });
    });

    const sortedTerms = Array.from(vocabMap.values()).sort((a, b) => a.term.localeCompare(b.term));

    // Group terms by first letter
    const groupedTerms = {};
    sortedTerms.forEach(t => {
      const firstLetter = t.term.charAt(0).toUpperCase();
      if (!groupedTerms[firstLetter]) {
        groupedTerms[firstLetter] = [];
      }
      groupedTerms[firstLetter].push(t);
    });

    // Create A-Z Index Bar
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
    const indexHTML = alphabet.map(letter => {
      const hasTerms = groupedTerms[letter] && groupedTerms[letter].length > 0;
      if (hasTerms) {
        return `<a href="#glossary-letter-${letter}" class="glossary-index-link">${letter}</a>`;
      } else {
        return `<span class="glossary-index-link disabled">${letter}</span>`;
      }
    }).join("");

    // Create Letter Sections
    const sectionsHTML = Object.keys(groupedTerms).sort().map(letter => {
      return `
        <div id="glossary-letter-${letter}" class="glossary-letter-section">
          <h2 class="glossary-letter-header">${letter}</h2>
          <div class="glossary-grid">
            ${groupedTerms[letter].map(t => `
              <div class="glossary-card">
                <h3 class="glossary-term">${t.term}</h3>
                <div class="glossary-def">${t.def}</div>
              </div>
            `).join("")}
          </div>
        </div>
      `;
    }).join("");

    this.mainViewport.innerHTML = `
      <div class="standards-view" style="padding: 2rem; max-width: 1000px; margin: 0 auto;">
        <h1 style="font-family: var(--font-heading); color: var(--text-main); margin-bottom: 1rem; font-size: 2.5rem; text-align: center;">Glossary of Terms</h1>
        
        <div class="glossary-index">
          ${indexHTML}
        </div>

        <div class="glossary-content">
          ${sectionsHTML}
        </div>
      </div>
    `;
  }

  findCurrentChapter() {
    for (const unit of this.units) {
      const ch = unit.chapters.find(c => c.id === this.activeChapterId);
      if (ch) return { unit, chapter: ch };
    }
    return { unit: this.units[0], chapter: this.units[0].chapters[0] };
  }

  // Enhance bold terms in content with interactive hover definition tooltips
  enhanceContentWithVocabHover(rawContent, vocabulary = []) {
    if (!rawContent) return '';

    // First convert any remaining raw markdown **Term** to <strong>Term</strong>
    let content = rawContent.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

    // Master Vocabulary Map across Units 1 through 12
    const masterVocab = {
      "Perspective": "A particular point of view or way of observing and interpreting events based on background and experiences.",
      "Spatial Perspective": "A geographer's point of view focusing on WHERE things are located, WHY they are located there, and WHAT spatial patterns they create.",
      "Physical Geography": "The branch of geography dealing with natural features, landforms, weather, climate, oceans, and ecosystems.",
      "Human Geography": "The branch of geography focusing on human activity, culture, population distribution, migration, cities, and governments.",
      "Spatial Pattern": "The arrangement or distribution of physical features or human activities across Earth's surface.",
      "Absolute Location": "The exact, fixed location of a place on Earth measured using coordinates (latitude/longitude) or a street address.",
      "Relative Location": "The position of a place described in relation to other places, landmarks, or bodies of water using directions.",
      "Latitude": "Imaginary lines that run East-West around the globe, measuring distance North or South of the Equator (0°).",
      "Longitude": "Imaginary lines that run North-South from pole to pole, measuring distance East or West from the Prime Meridian (0°).",
      "Equator": "The 0° line of latitude that divides the Earth into the Northern and Southern Hemispheres.",
      "Prime Meridian": "The 0° line of longitude passing through Greenwich, England, dividing Earth into Eastern and Western Hemispheres.",
      "Continents": "The seven main large landmasses on Earth: Asia, Africa, North America, South America, Antarctica, Europe, and Australia.",
      "Oceans": "The five large bodies of salt water: Pacific, Atlantic, Indian, Southern, and Arctic Oceans.",
      "Weather": "The short-term condition of the atmosphere at a specific time and place.",
      "Climate": "The long-term average weather conditions of a region measured over 30+ years.",
      "Climate Zone": "A region of the Earth categorized by similar temperature, precipitation, and vegetation patterns.",
      
      // Unit 2 Vocabulary
      "Prehistory": "The long period of human time before written records were invented.",
      "Paleolithic Era": "The Old Stone Age, characterized by nomadic hunter-gatherers, stone tools, animal skin clothing, and cave art.",
      "Neolithic Revolution": "The shift from hunting and gathering to settled agriculture and animal domestication, leading to early villages.",
      "Domestication": "The process of taming wild plants and animals for human agricultural use.",
      "Surplus": "An extra supply of food or goods beyond what is needed for immediate survival, allowing population growth and specialized jobs.",
      "Mesopotamia": "Greek for 'land between the rivers'—the ancient region located between the Tigris and Euphrates Rivers (modern Iraq).",
      "Fertile Crescent": "A crescent-shaped region in the Middle East with rich, fertile farming soil stretch between the Persian Gulf and Mediterranean Sea.",
      "Irrigation": "Supplying water to dry farmland through man-made canals, ditches, and levees.",
      "Cuneiform": "The world's first system of writing, developed by the Sumerians using wedge-shaped marks pressed into wet clay tablets.",
      "Ziggurat": "A massive pyramid-shaped stepped temple tower built by ancient Sumerians to honor their gods.",

      // Unit 3 Vocabulary
      "Southwest Asia": "The geographic region commonly known as the Middle East, connecting Asia, Africa, and Europe.",
      "Water Scarcity": "The lack of sufficient available fresh water resources to meet demands.",
      "Desalination": "The industrial process of removing salt and minerals from ocean sea water to produce fresh drinking water.",
      "Arid Climate": "A very dry climate with extremely low annual rainfall.",
      "Petroleum": "A liquid fossil fuel found beneath Earth's surface, refined into gasoline, diesel, and plastics.",
      "OPEC": "Organization of the Petroleum Exporting Countries—an international alliance of oil-producing nations that influences global oil supply and prices.",
      "Economic Diversification": "The process of expanding an economy into new business sectors to reduce dependence on a single resource like oil.",

      // Unit 4 Vocabulary
      "Nile River": "The longest river in the world (over 4,100 miles), flowing north from Central Africa into the Mediterranean Sea.",
      "Kemet": "The narrow, fertile strip of black silt land along the banks of the Nile River where Egyptians farmed.",
      "Deshret": "The vast, barren red desert sands bordering both sides of the Nile River valley.",
      "Nile Delta": "A broad, fan-shaped marshy region in northern Egypt where the Nile River splits into multiple branches.",
      "Inundation": "The annual flooding season of the Nile River (July to October) that deposited nutrient-rich silt onto farm fields.",
      "Pharaoh": "The supreme political and religious ruler of ancient Egypt, believed to be a living god on Earth.",
      "King Menes": "The legendary Egyptian king who unified Upper and Lower Egypt around 3100 BCE, creating the Double Crown.",
      "Double Crown": "The ceremonial crown combining the White Crown of Upper Egypt and Red Crown of Lower Egypt, symbolizing unified rule.",
      "Dynasty": "A series of rulers from the same royal family line.",
      "Hatshepsut": "One of ancient Egypt's most successful female pharaohs, who expanded international trade networks.",
      "Ramses II": "A powerful pharaoh who ruled for 66 years, famous for his military victories, Abu Simbel temples, and peace treaties.",
      "Hieroglyphics": "The ancient Egyptian writing system using picture symbols to represent sounds, words, and ideas.",
      "Papyrus": "An early form of paper made from the tall, fibrous reeds that grew along the marshy banks of the Nile River.",
      "Scribe": "A highly educated professional writer who kept official records in ancient Egypt.",
      "Rosetta Stone": "A carved black basalt stone containing a royal decree written in three scripts, allowing scholars to decipher hieroglyphics.",
      "Jean-François Champollion": "The French scholar who successfully deciphered Egyptian hieroglyphics in 1822 using the Rosetta Stone.",
      "Mastaba": "An ancient Egyptian tomb with a flat roof and sloping sides, built of sun-dried mud bricks.",
      "Step Pyramid of Djoser": "The world's first colossal stone monument, built at Saqqara by architect Imhotep around 2670 BCE.",
      "Imhotep": "The Egyptian architect and engineer who designed the Step Pyramid of Djoser.",
      "Great Pyramid of Giza": "The largest Egyptian pyramid, constructed for Pharaoh Khufu using over 2.3 million massive stone blocks.",
      "Great Sphinx": "A colossal limestone statue with the body of a lion and head of a pharaoh, guarding the Giza pyramid complex.",
      "Mummification": "The multi-step process of drying and embalming a dead body to preserve it for the afterlife.",
      "Ka": "The ancient Egyptian concept of the human soul or spiritual double.",
      "Canopic Jars": "Four decorative stone jars used during mummification to hold preserved internal organs.",
      "Book of the Dead": "A collection of sacred magic spells and prayers buried with mummies.",
      "Valley of the Kings": "A hidden desert valley near Luxor where New Kingdom pharaohs were buried in secret rock-cut tombs.",

      // Unit 5 Vocabulary
      "Sahel": "A semi-arid narrow transition belt of land separating the Sahara Desert from southern savannas.",
      "Savanna": "A tropical grassland region with scattered trees, warm year-round temperatures, and distinct wet and dry seasons.",
      "Great Rift Valley": "A massive geological trench stretching over 4,000 miles down East Africa.",
      "Trans-Saharan Trade": "Historic trade routes across the Sahara Desert where Arab and West African merchants traded salt for gold.",
      "Mansa Musa": "The legendary ruler of the Mali Empire (c. 1312–1337 CE) whose famous pilgrimage to Mecca revealed his immense wealth.",
      "Timbuktu": "An ancient West African city in Mali that became a world-renowned center of Islamic learning, trade, and universities.",
      "Transatlantic Slave Trade": "The forced migration of over 12 million enslaved African people across the Atlantic Ocean to the Americas.",
      "Middle Passage": "The brutal sea voyage across the Atlantic Ocean forced upon enslaved Africans in overcrowded ships.",
      "Scramble for Africa": "The rapid invasion, colonization, and division of African territory by European powers between 1881 and 1914.",
      "Berlin Conference": "An 1884–1885 meeting of European powers in Berlin that drew artificial colonial borders across Africa.",
      "Apartheid": "An official government policy of strict legal racial segregation in South Africa from 1948 to 1994.",
      "Nelson Mandela": "An anti-apartheid revolutionary, political prisoner for 27 years, and the first Black president of South Africa.",
      "Rwandan Genocide": "The 1994 state-sponsored mass murder of approximately 800,000 Tutsi minority citizens in Rwanda over 100 days.",
      "Lost Boys of Sudan": "A group of over 20,000 Sudanese boys who walked barefoot over 1,000 miles across East Africa to escape civil war.",

      // Unit 6 Vocabulary (India)
      "Subcontinent": "A large, distinct landmass that is part of a continent but set off by natural physical barriers.",
      "Monsoon": "A seasonal wind pattern in South Asia that causes wet rainy summers and dry winters.",
      "Himalayas": "The highest mountain range on Earth, forming a natural northern barrier across South Asia.",
      "Hindu Kush": "A high mountain range stretching across northwest South Asia connecting the Himalayas.",
      "Deccan Plateau": "A large triangular plateau occupying most of southern India.",
      "Ghats": "Coastal mountain chains bordering India's peninsula—the Western Ghats and Eastern Ghats.",
      "Thar Desert": "The Great Indian Desert, a large arid region in northwestern India.",
      "Indus River": "A major river flowing from Tibet through Pakistan to the Arabian Sea.",
      "Ganges River": "A sacred river flowing over 1,500 miles across northern India.",
      "Brahmaputra River": "A major river originating in Tibet, flowing through northeast India into Bangladesh.",
      "Indus Valley Civilization": "One of the world's earliest urban civilizations (c. 2500 BCE) famous for planned grid cities like Harappa and Mohenjo-Daro.",
      "Hinduism": "One of the world's oldest religions, originating in India, centered on Karma, Dharma, and Reincarnation.",
      "Karma": "The spiritual law of cause and effect in Hinduism and Buddhism.",
      "Reincarnation": "The belief that the soul is reborn into a new body after physical death.",
      "Buddhism": "A major world religion founded by Siddhartha Gautama in ancient India.",
      "Siddhartha Gautama": "An ancient Indian prince who achieved enlightenment to become the Buddha.",
      "Ashoka the Great": "A powerful Mauryan emperor who converted to Buddhism and carved moral Rock Edicts.",
      "Gupta Empire": "An ancient Indian empire celebrated as India's Golden Age for discoveries in math (zero) and science.",
      "Mughal Empire": "A powerful Islamic empire that ruled most of India from the 16th to 19th centuries.",
      "Akbar the Great": "The greatest Mughal emperor who promoted religious tolerance and cultural blending.",
      "Taj Mahal": "A breathtaking white marble mausoleum built in Agra by Mughal Emperor Shah Jahan.",
      "Mahatma Gandhi": "An Indian leader who pioneered nonviolent civil disobedience (Satyagraha) to win independence.",
      "Salt March": "A 1930 nonviolent protest led by Gandhi walking 240 miles to the sea to make salt.",
      "Partition of India": "The 1947 division of British India into two independent nations: India and Pakistan.",

      // Unit 7 Vocabulary (China)
      "Himalayas": "The highest mountain range on Earth, forming a natural physical boundary between China and South Asia.",
      "Gobi Desert": "A vast, cold desert region stretching across northern China and Mongolia.",
      "Taklamakan Desert": "A dangerous, hyper-arid desert in northwestern China.",
      "Huang He (Yellow River)": "A major river in northern China famous for its rich yellow loess soil and destructive floods.",
      "Chang Jiang (Yangtze River)": "China's longest river (over 3,900 miles), serving as a vital agricultural waterway.",
      "Loess": "Fine, windblown yellow silt soil deposited along the Huang He valley.",
      "Arable": "Land that is suitable and fertile enough for growing farm crops.",
      "Shang Dynasty": "China's first historically documented dynasty (c. 1600–1046 BCE).",
      "Oracle Bones": "Animal bones and turtle shells carved with early Chinese characters used for divination.",
      "Bronze Casting": "The complex metalworking technique mastered by Shang artisans.",
      "Zhou Dynasty": "China's longest-lasting dynasty (c. 1046–256 BCE) that introduced the Mandate of Heaven.",
      "Mandate of Heaven": "The ancient Chinese political belief that a ruler's authority was granted by divine heaven.",
      "Feudal": "A government system where kings grant land to noble lords in exchange for military service.",
      "Warring States Period": "A chaotic 250-year era of civil war (475–221 BCE) where seven regional states fought for control.",
      "Confucianism": "A major Chinese philosophy founded by Confucius emphasizing moral ethics and filial piety.",
      "Filial Piety": "The traditional Confucian virtue of deep respect and care shown by children toward their parents.",
      "Daoism (Taoism)": "A philosophy founded by Laozi emphasizing living in harmony with nature (the Dao).",
      "Yin and Yang": "The ancient Chinese concept of opposing yet complementary natural forces.",
      "Legalism": "A political philosophy advocating strict written laws and harsh punishments.",
      "Qin Dynasty": "The first dynasty to unify China (221–206 BCE) under Emperor Qin Shi Huangdi.",
      "Qin Shi Huangdi": "The ambitious ruler who unified China in 221 BCE to become China's First Emperor.",
      "Great Wall of China": "A colossal series of stone and earthen defensive fortifications built across northern China.",
      "Terracotta Army": "Thousands of life-sized clay warrior statues buried near Xi'an in the tomb of Qin Shi Huangdi.",
      "Han Dynasty": "A golden age dynasty in Chinese history (202 BCE – 220 CE) famous for the Silk Road and paper.",
      "Silk Road": "An ancient network of overland trade routes connecting China across Central Asia.",
      "Paper": "A revolutionary lightweight writing material invented in China around 105 CE by Cai Lun.",
      "Sui Dynasty": "The dynasty (581–618 CE) that reunited China and constructed the Grand Canal.",
      "Grand Canal": "A 1,100-mile artificial waterway connecting the Yellow and Yangtze Rivers.",
      "Tang Dynasty": "A golden age dynasty (618–907 CE) famous for expansion, trade, and poets like Li Bai.",
      "Song Dynasty": "A culturally brilliant dynasty (960–1279 CE) known for printing, gunpowder, and paper money.",
      "Printing": "The revolutionary technique of carving woodblocks or movable type to mass-produce books.",
      "Gunpowder": "An explosive chemical mixture invented by Chinese Daoist alchemists.",
      "Magnetic Compass": "An ancient Chinese navigation invention indicating magnetic north.",
      "Paper Money": "The world's first paper currency (called jiaozi), developed during the Song Dynasty.",
      "Yuan Dynasty": "The Mongol-ruled dynasty of China (1271–1368 CE) established by Kublai Khan.",
      "Kublai Khan": "The grandson of Genghis Khan who conquered the Song Dynasty and became emperor of the Yuan Dynasty.",
      "Genghis Khan": "The legendary Mongol warlord who united the steppe tribes and built the largest continuous land empire.",
      "Marco Polo": "A Venetian merchant who lived in Kublai Khan's court for 17 years and wrote a famous travel memoir.",
      "Ming Dynasty": "The native Chinese dynasty (1368–1644 CE) that built the Forbidden City and rebuilt the Great Wall.",
      "Forbidden City": "The grand imperial palace complex in Beijing constructed during the Ming Dynasty.",
      "Zheng He": "The famous Ming Dynasty admiral who commanded seven giant naval treasure fleet expeditions.",

      // Unit 8 Vocabulary (Modern Communist China)
      "Boxer Rebellion": "A violent 1899–1901 anti-foreign and anti-Christian uprising in China led by the Society of Righteous and Harmonious Fists.",
      "Spheres of Influence": "Areas in 19th-century China where foreign imperialist nations controlled trade and economic resources.",
      "Eight-Nation Alliance": "An international military coalition of eight foreign powers that invaded China in 1900.",
      "Qing Dynasty": "China's last imperial dynasty (1644–1912), which collapsed following foreign imperialism and revolution.",
      "Sun Yat-sen": "A revered revolutionary leader known as the 'Father of Modern China' who founded the Republic of China in 1912.",
      "1911 Revolution": "The Xinhai Revolution that overthrew the Qing Dynasty, ending 2,000 years of imperial dynastic rule.",
      "Three Principles of the People": "Sun Yat-sen's revolutionary political philosophy centered on Nationalism, Democracy, and Livelihood.",
      "Republic of China": "The democratic government established in China in 1912 following the fall of the Qing Dynasty.",
      "Chinese Communist Party (CCP)": "The ruling political party of China, founded in 1921, led to power by Mao Zedong in 1949.",
      "Mao Zedong": "The communist revolutionary leader who led the CCP to victory in the Chinese Civil War and ruled the PRC.",
      "Chiang Kai-shek": "The leader of the Nationalist Party (KMT) who fought against the Communists before retreating to Taiwan.",
      "Long March": "A heroic 6,000-mile military retreat by the Chinese Red Army across mountains and rivers (1934–1935).",
      "People's Republic of China (PRC)": "The official communist state established in Beijing by Mao Zedong on October 1, 1949.",
      "Great Leap Forward": "Mao Zedong's radical 1958 economic campaign intended to rapidly industrialize China through collective communes.",
      "Communes": "Massive government-controlled collective farms in Communist China.",
      "Backyard Furnaces": "Small crude iron smelters built by Chinese villagers during the Great Leap Forward.",
      "Great Chinese Famine": "A catastrophic famine from 1959 to 1961 caused by Great Leap Forward policies.",
      "Cultural Revolution": "A decade of political turmoil (1966–1976) launched by Mao Zedong to purge political rivals.",
      "Red Guards": "Mass paramilitary groups of radicalized students who enforced Mao's orders during the Cultural Revolution.",
      "Little Red Book": "A pocket-sized book of Quotations from Chairman Mao Zedong.",
      "Four Olds": "Traditional elements targeted for destruction during the Cultural Revolution: Old Customs, Old Culture, Old Habits, and Old Ideas.",
      "Deng Xiaoping": "The reformist Chinese leader who took power in 1978 and launched China's market economic reforms.",
      "Four Modernizations": "Deng Xiaoping's plan to modernize China's Agriculture, Industry, National Defense, and Science/Technology.",
      "Special Economic Zones (SEZs)": "Designated coastal cities in China (such as Shenzhen) that used free-market policies.",
      "Market Economy": "An economic system based on supply and demand, private business enterprise, and foreign trade.",
      "Tiananmen Square Protests": "A series of student-led pro-democracy demonstrations in Beijing in spring 1989.",
      "Goddess of Democracy": "A 33-foot foam and plaster statue constructed by art students in Tiananmen Square.",
      "Martial Law": "Temporary military rule imposed by a government during times of emergency.",
      "Tank Man": "An unidentified brave Chinese protester who famously stood alone in front of a column of military tanks in Beijing.",

      // Unit 9 Vocabulary (Japan)
      "Archipelago": "A chain or group of islands surrounded by a large body of water.",
      "Ring of Fire": "A major horseshoe-shaped area in the basin of the Pacific Ocean where earthquakes and volcanic eruptions occur.",
      "Tsunami": "A series of giant sea waves caused by undersea earthquakes, volcanic eruptions, or landslides.",
      "Mount Fuji": "Japan's highest and most famous snow-capped active volcanic mountain (12,388 feet).",
      "Population Density": "The average number of people living per unit of land area.",
      "Terraced Farming": "Sculpting steep mountain slopes into flat step-like steps to grow crops like rice.",
      "Feudalism": "A social and political system where military lords grant land to warriors in exchange for military service.",
      "Emperor": "The ceremonial religious leader of Japan, believed to be descended from the sun goddess Amaterasu.",
      "Shogun": "The supreme military commander and actual ruler of feudal Japan.",
      "Daimyo": "Powerful landowning noble warlords who governed regional provinces in feudal Japan.",
      "Samurai": "The elite armored warrior class of feudal Japan who served daimyo warlords and lived by the Bushido code.",
      "Bushido": "The strict ethical code of honor, loyalty, courage, discipline, and self-sacrifice followed by samurai warriors.",
      "Kamikaze": "Japanese for 'Divine Wind'—the legendary typhoons in 1274 and 1281 that destroyed invading Mongol fleets.",
      "Tokugawa Shogunate": "The feudal government established by Tokugawa Ieyasu in 1603 that enforced 250 years of national isolation.",
      "Commodore Matthew Perry": "The American naval officer who led four armed steam warships into Tokyo Bay in 1853, forcing Japan to open trade ports.",
      "Treaty of Kanagawa": "The 1854 historic treaty signed between the US and Japan that opened Japanese ports to foreign trade.",
      "Meiji Restoration": "The 1868 political revolution that restored power to Emperor Meiji, abolished shogunate rule, and launched rapid industrialization.",
      "Industrialization": "The process of developing large-scale factory manufacturing, modern transportation networks, and advanced technology.",
      "Imperialism": "A state policy of extending a nation's power and influence by acquiring foreign territories and colonies.",
      "First Sino-Japanese War": "The 1894–1895 war where modernized Japan defeated Qing Dynasty China, gaining control over Taiwan.",
      "Russo-Japanese War": "The 1904–1905 war where Japan defeated imperial Russia, marking the first time a modern Asian nation defeated a major European power.",
      "Annexation of Korea": "The forced 1910 takeover and colonization of the Korean peninsula by the Empire of Japan.",
      "Pearl Harbor": "The surprise Japanese military air attack on the US naval base at Pearl Harbor, Hawaii, on December 7, 1941.",
      "Battle of Midway": "A decisive 1942 naval battle in the Pacific where US forces sank four Japanese aircraft carriers.",
      "Island Hopping": "The military strategy used by Allied forces in the Pacific, capturing strategic islands while bypassing heavily fortified ones.",
      "Battle of Iwo Jima": "A fierce 1945 Pacific battle where US Marines captured the volcanic island of Iwo Jima.",
      "Manhattan Project": "The secret top-priority US scientific project that developed the world's first atomic nuclear weapons during World War II.",
      "Harry S. Truman": "The 33rd US President who made the decision to drop atomic bombs on Hiroshima and Nagasaki.",
      "Hiroshima": "The Japanese industrial city targeted by the first atomic bomb ('Little Boy') dropped by the US on August 6, 1945.",
      "Nagasaki": "The Japanese port city targeted by the second atomic bomb ('Fat Man') dropped by the US on August 9, 1945.",
      "V-J Day": "Victory over Japan Day (August 15 / September 2, 1945), marking the official end of World War II.",
      "General Douglas MacArthur": "The Allied Supreme Commander who led the post-WWII occupation and reconstruction of Japan.",
      "Article 9": "The famous clause in Japan's 1947 pacifist constitution where Japan permanently renounces war.",
      "Japanese Economic Miracle": "The rapid post-WWII era of economic growth that transformed ruined Japan into the world's second-largest economy.",
      "Shinkansen": "Japan's high-speed bullet train network, introduced in 1964, capable of speeds exceeding 200 mph.",

      // Unit 10 Vocabulary (Southeast Asia: Korea & Vietnam)
      "Southeast Asia": "The geographic subregion of Asia consisting of mainland Indochina and maritime archipelago nations.",
      "Indochina Peninsula": "The mainland peninsula of Southeast Asia lying between India and China.",
      "Mekong River": "A major river in Southeast Asia flowing 2,700 miles from Tibet through six countries into the South China Sea.",
      "Monsoon Climate": "A seasonal tropical climate featuring heavy summer rainy seasons and warm dry winter seasons.",
      "Biodiversity": "The rich variety of plant and animal species living within a specific ecological environment.",
      "Korean Peninsula": "A mountainous peninsula in East Asia extending south from China, bordered by the Yellow Sea and Sea of Japan.",
      "38th Parallel": "The line of latitude (38° N) chosen in 1945 to divide the Korean peninsula into Soviet (North) and American (South) zones.",
      "Cold War": "A global era of political and military tension (1945–1991) between the democratic US and communist Soviet Union.",
      "Korean War": "A major Cold War conflict (1950–1953) fought between communist North Korea and democratic South Korea.",
      "Inchon Landing": "A daring 1950 surprise amphibious military assault led by US General Douglas MacArthur, recapturing Seoul.",
      "Demilitarized Zone (DMZ)": "A heavily fortified 2.5-mile-wide buffer zone along the 38th Parallel separating North and South Korea.",
      "Armistice": "An agreement made by opposing sides in a war to stop fighting; a cease-fire.",
      "Totalitarianism": "A strict government system where a single dictator or political party holds absolute control over public and private life.",
      "Juche": "North Korea's official state ideology of extreme national self-reliance and complete loyalty to the Kim ruling dynasty.",
      "Hermit Kingdom": "A nickname for North Korea due to its extreme isolation, censorship, and restricted borders.",
      "K-Pop": "Korean popular music, part of the global 'Korean Wave' (Hallyu) cultural export alongside K-dramas.",
      "French Indochina": "The French colonial empire in Southeast Asia (1887–1954) comprising Vietnam, Laos, and Cambodia.",
      "Ho Chi Minh": "The Vietnamese communist revolutionary leader who fought against French colonialism and US forces.",
      "Viet Minh": "A communist-led Vietnamese nationalist movement founded by Ho Chi Minh in 1941 to fight for independence.",
      "Battle of Dien Bien Phu": "The decisive 1954 battle where Viet Minh forces defeated the French army, ending French rule in Indochina.",
      "17th Parallel": "The temporary boundary established in 1954 dividing Vietnam into communist North Vietnam and pro-Western South Vietnam.",
      "Domino Theory": "The Cold War belief that if one nation fell to communism, neighboring nations would fall like dominos.",
      "Gulf of Tonkin Resolution": "The 1964 congressional resolution authorizing US President Lyndon B. Johnson to deploy full military forces in Vietnam.",
      "Viet Cong": "Communist guerilla fighters in South Vietnam who fought against South Vietnamese and US troops using jungle hideouts.",
      "Tet Offensive": "A massive 1968 coordinated surprise attack by Viet Cong and North Vietnamese forces across 100 South Vietnamese cities.",
      "Fall of Saigon": "The capture of South Vietnam's capital by North Vietnamese forces on April 30, 1975, unifying Vietnam under communist rule.",
      "Doi Moi": "Vietnam's 1986 'Economic Renovation' reforms that introduced free-market policies and private business enterprise.",
      "ASEAN": "Association of Southeast Asian Nations—a regional alliance of 10 nations promoting economic growth and trade.",
      "Eco-Tourism": "Responsible travel to natural areas that conserves the environment and sustains local community well-being.",

      // Unit 11 Vocabulary (Australia & Oceania)
      "Island Continent": "Australia's unique geographic designation as both the world's smallest continent and largest island.",
      "The Outback": "The vast, dry, interior desert and semi-arid wilderness region occupying over 70% of Australia.",
      "Great Barrier Reef": "The world's largest coral reef system, stretching over 1,400 miles off Queensland in the Coral Sea.",
      "Uluru (Ayers Rock)": "A massive sacred sandstone monolith located in the heart of Australia's Northern Territory Outback.",
      "Great Dividing Range": "Australia's longest mountain range, running parallel along the eastern coastline.",
      "Aborigines": "The original indigenous peoples of Australia who lived on the continent for over 50,000 years.",
      "Dreamtime (The Dreaming)": "The sacred Aboriginal spiritual belief system centered on ancestral spirit beings who created the world.",
      "Boomerang": "A curved wooden hunting tool invented by Australian Aborigines.",
      "Didgeridoo": "An ancient Aboriginal wind instrument made from a hollowed-out eucalyptus branch.",
      "Maori": "The indigenous Polynesian people of New Zealand who settled the islands around 1300 CE.",
      "Haka": "A traditional Maori ceremonial war dance involving rhythmic chanting and foot-stamping.",
      "Abel Tasman": "The Dutch explorer who became the first European to reach Tasmania and New Zealand in 1642.",
      "Captain James Cook": "The British naval explorer who mapped the eastern coast of Australia in 1770.",
      "Penal Colony": "A settlement used to exile convicted prisoners, established by Britain in Australia starting in 1788.",
      "First Fleet": "The fleet of 11 British ships carrying over 700 convicts that landed at Sydney Cove on January 26, 1788.",
      "Botany Bay": "The bay near modern Sydney explored by Captain James Cook in 1770.",
      "Geographic Isolation": "The physical separation of a landmass from other continents over millions of years.",
      "Marsupials": "Mammals that give birth to underdeveloped young that complete growth inside a protective pouch.",
      "Monotremes": "Rare egg-laying mammals unique to Australia and New Guinea (platypus and echidna).",
      "Platypus": "A unique semi-aquatic Australian monotreme featuring a duck bill, beaver tail, and webbed feet.",
      "Endemic Species": "Plant or animal species naturally found in only one specific geographic location on Earth.",
      "Invasive Species": "Non-native plants or animals introduced to an ecosystem that cause severe damage.",
      "European Rabbit": "An invasive species introduced to Australia in 1859 that multiplied into hundreds of millions.",
      "Cane Toad": "A toxic invasive toad introduced to Australia in 1935 that poisoned native predators.",
      "Coral Bleaching": "The process where stressed coral polyps expel beneficial algae due to warming ocean temperatures.",
      "Biological Control": "Using natural predators, viruses, or parasites to control pest populations.",
      "Oceania": "The vast geographic region spanning thousands of islands across the Central and South Pacific Ocean.",
      "Melanesia": "A Pacific island subregion northeast of Australia meaning 'black islands'.",
      "Micronesia": "A Pacific island subregion north of the equator meaning 'small islands'.",
      "Polynesia": "A vast triangular Pacific island subregion meaning 'many islands'.",
      "High Islands": "Mountainous Pacific islands formed by volcanic eruptions, featuring rich soil and fresh water.",
      "Low Islands (Atolls)": "Ring-shaped coral islands built on submerged underwater volcanoes, with low elevation.",
      "Commonwealth of Australia": "The official democratic federal nation established on January 1, 1901.",
      "Parliamentary Democracy": "A democratic government system where citizens elect members of parliament who select the Prime Minister.",
      "Mining Industry": "A dominant sector of Australia's economy, exporting iron ore, coal, gold, and lithium to Asian markets.",
      "Australian Rules Football (Footy)": "A fast-paced, high-contact native Australian sport played on an oval cricket field.",

      // Unit 12 Vocabulary (The Modern World & Globalization)
      "Globalization": "The increasing connection and interdependence of world economies, cultures, governments, and populations through international trade, technology, and communication.",
      "Economic Interdependence": "A condition where nations rely on one another to trade for resources, raw materials, food, and manufactured goods.",
      "Outsourcing": "The business practice of contracting jobs or manufacturing operations to foreign countries to reduce production costs.",
      "Supply Chain": "The complex international network of steps, transport, and businesses involved in producing and delivering a product.",
      "Industrial Revolution": "The historic transition from manual handmade crafting to machine factory manufacturing, beginning in Great Britain in the mid-1700s.",
      "Automation": "The use of computers, robotics, and advanced technology to operate manufacturing processes without human labor.",
      "Information Age": "The modern era characterized by rapid computer technology, microprocessors, artificial intelligence, and instant global communication.",
      "Urbanization": "The rapid movement of human populations from rural countryside areas into expanding cities and urban centers.",
      "Megacity": "A massive urban metropolitan area with a total human population exceeding 10 million residents.",
      "Push Factors": "Negative conditions that force or encourage people to leave their home region (such as poverty, drought, or war).",
      "Pull Factors": "Positive conditions that attract migrants to a new location (such as jobs, education, and healthcare).",
      "Modernization": "The process of updating national infrastructure, industry, technology, and public institutions to improve living standards.",
      "Infrastructure": "The basic physical structures and facilities needed for a society to operate (roads, bridges, power grids, water pipes).",
      "Human Development Index (HDI)": "A summary measure compiled by the UN tracking a nation's average achievements in health, education, and living standards.",
      "Demographics": "Statistical data relating to the population and particular groups within it.",
      "Population Pyramid": "A bar graph showing the distribution of a population by age groups and gender.",
      "Demographic Transition": "The historical model showing how population growth rates change as a nation industrializes.",
      "Carrying Capacity": "The maximum population size of a species or human community that an environment can sustain indefinitely.",
      "Deforestation": "The large-scale clearing or removal of natural forests for agriculture, timber logging, or urban expansion.",
      "Carbon Footprint": "The total amount of greenhouse gases generated by human actions and industrial activities.",
      "Renewable Energy": "Clean energy derived from natural resources that replenish continuously (solar, wind, hydroelectric, geothermal).",
      "Sustainability": "Meeting present economic and social needs without compromising the ability of future generations to meet their own needs.",
      "Global Citizenship": "The understanding that individuals belong to an interconnected worldwide community and share global responsibilities.",
      "United Nations (UN)": "An international organization established in 1945 comprising 193 member states dedicated to peace, security, and human rights.",
      "World Health Organization (WHO)": "A specialized UN agency responsible for international public health and disease prevention."
    };

    // Blend chapter vocabulary
    if (vocabulary && Array.isArray(vocabulary)) {
      vocabulary.forEach(v => {
        if (v.term && v.definition) {
          masterVocab[v.term] = v.definition;
        }
      });
    }

    // Replace <strong>Term</strong> with hover tooltip markup
    return content.replace(/<strong>(.*?)<\/strong>/gi, (match, termText) => {
      const cleanTerm = termText.trim();
      // Case-insensitive lookup in masterVocab
      const matchedKey = Object.keys(masterVocab).find(k => k.toLowerCase() === cleanTerm.toLowerCase());
      
      if (matchedKey) {
        const def = masterVocab[matchedKey];
        return `
          <span class="vocab-highlight">
            ${cleanTerm}
            <span class="vocab-tooltip">📖 <strong>${matchedKey}:</strong> ${def}</span>
          </span>
        `;
      } else {
        return match; // Keep standard <strong> if no definition match
      }
    });
  }

  renderReaderView() {
    const { unit, chapter } = this.findCurrentChapter();
    this.toolbarTitle.innerText = `${unit.title} — ${chapter.title}`;

    const stdBadges = chapter.standards.map(code => {
      const std = this.standards.find(s => s.code === code);
      return `
        <span class="standard-pill" title="${std ? std.description : ''}">
          🎯 IN Standard ${code}: ${std ? std.title : ''}
        </span>
      `;
    }).join("");

    const enhancedContent = this.enhanceContentWithVocabHover(chapter.content, chapter.vocabulary);

    this.mainViewport.innerHTML = `
      <article class="reader-container">
        <div class="standards-badge-bar">
          ${stdBadges}
        </div>

        <header class="reader-header">
          <h1>${chapter.title}</h1>
          <div class="reader-meta">
            <span>⏱️ ${chapter.estimatedReadTime} read</span>
            <span>📚 Unit ${unit.unitNumber}</span>
          </div>
        </header>

        <!-- Audio Read-Aloud Toolbar -->
        <div class="audio-bar">
          <div class="audio-info">
            <span>🔊 Read Aloud Assistant</span>
          </div>
          <div>
            <button class="audio-btn" id="play-audio-btn">▶ Read Chapter</button>
            <button class="audio-btn" id="stop-audio-btn" style="background: #ef4444; display: none;">⏹ Stop</button>
          </div>
        </div>

        <!-- Main Reading Content -->
        <div class="reading-body" id="chapter-text-content">
          ${enhancedContent}
        </div>

        <!-- Interactive Vocabulary Box -->
        ${chapter.vocabulary ? `
          <section class="vocab-box">
            <h3>📖 Key Vocabulary (Hover over bold terms in text above to view definitions!)</h3>
            <div class="vocab-cards">
              ${chapter.vocabulary.map(v => `
                <div class="vocab-card">
                  <div class="vocab-term">${v.term}</div>
                  <div class="vocab-def">${v.definition}</div>
                </div>
              `).join("")}
            </div>
          </section>
        ` : ''}

        <!-- End of Chapter Comprehension Quiz -->
        ${chapter.quiz ? `
          <section class="quiz-box">
            <h3>📝 Comprehension Check</h3>
            ${chapter.quiz.map((q, qIndex) => `
              <div class="quiz-item" data-q-index="${qIndex}">
                <div class="quiz-question">${qIndex + 1}. ${q.question}</div>
                <div class="quiz-options">
                  ${q.options.map((opt, oIndex) => `
                    <button class="quiz-option-btn" data-q="${qIndex}" data-opt="${oIndex}">
                      ${opt}
                    </button>
                  `).join("")}
                </div>
                <div class="quiz-feedback" id="feedback-${qIndex}" style="display: none;"></div>
              </div>
            `).join("")}
          </section>
        ` : ''}
      </article>
    `;

    this.bindReaderEvents(chapter);
  }

  bindReaderEvents(chapter) {
    // Audio Player
    const playBtn = document.getElementById("play-audio-btn");
    const stopBtn = document.getElementById("stop-audio-btn");
    const textContent = document.getElementById("chapter-text-content");

    if (playBtn) {
      playBtn.addEventListener("click", () => {
        if (this.audioReader.isSpeaking && !this.audioReader.isPaused) {
          this.audioReader.pause();
          playBtn.innerText = "▶ Resume";
        } else if (this.audioReader.isPaused) {
          this.audioReader.resume();
          playBtn.innerText = "⏸ Pause";
        } else {
          this.audioReader.speak(textContent);
          playBtn.innerText = "⏸ Pause";
          stopBtn.style.display = "inline-flex";
        }
      });
    }

    if (stopBtn) {
      stopBtn.addEventListener("click", () => {
        this.audioReader.stop();
        playBtn.innerText = "▶ Read Chapter";
        stopBtn.style.display = "none";
      });
    }

    // Quiz Options
    if (chapter.quiz) {
      document.querySelectorAll(".quiz-option-btn").forEach(btn => {
        btn.addEventListener("click", (e) => {
          const qIndex = parseInt(e.target.getAttribute("data-q"));
          const oIndex = parseInt(e.target.getAttribute("data-opt"));
          const quizItem = chapter.quiz[qIndex];
          const feedbackEl = document.getElementById(`feedback-${qIndex}`);

          const parent = e.target.closest(".quiz-options");
          parent.querySelectorAll(".quiz-option-btn").forEach(b => b.classList.remove("correct", "incorrect"));

          if (oIndex === quizItem.correct) {
            e.target.classList.add("correct");
            feedbackEl.style.display = "block";
            feedbackEl.className = "quiz-feedback callout-tip";
            feedbackEl.innerHTML = `<strong>✅ Correct!</strong> ${quizItem.explanation}`;
          } else {
            e.target.classList.add("incorrect");
            feedbackEl.style.display = "block";
            feedbackEl.className = "quiz-feedback callout-warning";
            feedbackEl.innerHTML = `<strong>❌ Not quite.</strong> ${quizItem.explanation}`;
          }
        });
      });
    }
  }

  renderStandardsView() {
    this.toolbarTitle.innerText = "Indiana Academic Standards Coverage (Grade 7)";

    this.mainViewport.innerHTML = `
      <div style="max-width: 900px; width: 100%;">
        <div class="card" style="margin-bottom: 2rem; background: linear-gradient(135deg, #312e81 0%, #4338ca 100%); color: white;">
          <h2 style="font-family: var(--font-heading); margin-bottom: 0.5rem;">🎯 Indiana Standards Alignment Matrix</h2>
          <p style="font-size: 0.95rem; opacity: 0.9;">
            This textbook is designed specifically for Indiana Grade 7 Social Studies. Every chapter, primary source, and curriculum reading maps directly to official state standards.
          </p>
        </div>

        <div style="display: flex; flex-direction: column; gap: 1rem;">
          ${this.standards.map(std => {
            const alignedChapters = [];
            this.units.forEach(u => u.chapters.forEach(c => {
              if (c.standards.includes(std.code)) alignedChapters.push({ u, c });
            }));

            return `
              <div class="card">
                <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.5rem;">
                  <span class="standard-pill">${std.category} • ${std.code}</span>
                  <span style="font-size: 0.8rem; color: var(--text-muted);">${alignedChapters.length} Aligned Chapter(s)</span>
                </div>
                <h3 style="font-family: var(--font-heading); font-size: 1.1rem; margin-bottom: 0.4rem;">${std.title}</h3>
                <p style="font-size: 0.9rem; color: var(--text-muted); margin-bottom: 1rem;">${std.description}</p>
                
                <div style="font-size: 0.85rem;">
                  <strong>Covered In:</strong>
                  <ul style="margin-top: 0.3rem; padding-left: 1.2rem;">
                    ${alignedChapters.map(item => `
                      <li>📖 Unit ${item.u.unitNumber}: ${item.c.title}</li>
                    `).join("")}
                  </ul>
                </div>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    `;
  }
}

// Initialize Application when DOM ready
document.addEventListener("DOMContentLoaded", () => {
  window.app = new DigitalTextbookApp();
});
