/* SleepShift HK v4 — Evidence-Based 12-Branch Clinical Prescription Engine
   3 Specialties × 4 Distinct Subtypes = 12 Non-Generic Clinical Protocols
   Literature Grounding:
   - CBT-I: AASM 2021 Clinical Practice Guideline (Edinger et al.), Spielman Sleep Restriction (SE% & 5.5h safe floor), Bootzin 20-Min Stimulus Control, Beaudoin Cognitive Shuffling
   - TCM: 《中醫內科學・不寐》四證辨證施治（肝火擾心、痰熱擾心／胃不和則臥不安、心脾兩虛、心腎不交）＋ 醫管局中醫教研中心耳穴與藥食同源原則
   - Physio: Kim et al. (PMC8544534) Cervical Pillow Alignment, HK Orthopedic/Physio Guidelines (Supine knee-pillow, Side knee-spacer, Log-Roll, Chin-Tuck PIR, Cervical Radiculopathy Red Flags)
*/

(function () {
  function calcClockMinusHours(wakeHHMM, hours) {
    const parts = (wakeHHMM || '07:30').split(':').map(Number);
    const wakeMin = (parts[0] || 7) * 60 + (parts[1] || 30);
    const deltaMin = Math.round(hours * 60);
    let bedMin = (wakeMin - deltaMin) % 1440;
    if (bedMin < 0) bedMin += 1440;
    const hh = String(Math.floor(bedMin / 60)).padStart(2, '0');
    const mm = String(bedMin % 60).padStart(2, '0');
    return `${hh}:${mm}`;
  }

  function formatHoursMin(hours) {
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    return m === 0 ? `${h} 小時` : `${h} 小時 ${m} 分鐘`;
  }

  const MODALITIES = {
    /* =========================================================================
       SPECIALTY 1: AASM 2021 MULTICOMPONENT CBT-I (NON-BREATHING CORE)
       ========================================================================= */
    sleepshift: {
      id: 'sleepshift',
      shortName: 'AASM 標準 CBT-I 專科',
      badge: '美國睡眠醫學會 AASM 2021 一線標準多組分 CBT-I 系統',
      evidenceRefs: [
        'Edinger JD et al., J Clin Sleep Med (2021) — AASM Behavioral & Psychological Treatments for Chronic Insomnia Guideline（強烈推薦多組分 CBT-I，明確指出單純放鬆或睡眠衛生不足以治療失眠）',
        'Spielman AJ — Sleep Restriction Therapy (SE% = TST ÷ TIB × 100%，目標 ≥ 85%，安全下限 5.5 小時)',
        'Bootzin RR — Stimulus Control Therapy (20 分鐘離床法則) & Beaudoin L. — Cognitive Shuffling'
      ],
      methodologyTitle: '為何單靠呼吸或睡眠衛生（如叫你早啲瞓）反而令失眠更差？',
      methodologyDesc:
        'AASM 2021 臨床指引明確指出：單純聽放鬆音頻或「睡眠衛生教育」喺隨機對照試驗中療效薄弱，真正達到長期緩解係靠「睡眠限制療法（精準壓縮躺床時間去重建睡眠驅力）＋ 刺激控制（20 分鐘未瞓即離床重建大腦對床嘅條件反射）＋ 認知重構」。',
      pillars: [
        {
          title: '1. 真實數學公式：睡眠限制窗 (Sleep Restriction)',
          desc: '如果你每晚躺喺床 8 小時但實際只瞓到 5.5 小時（睡眠效率 69%），提早上床只會令大腦喺床上學識「焦慮發呆」。系統會計出你今晚最早落床時間！'
        },
        {
          title: '2. Bootzin 20 分鐘刺激控制法則',
          desc: '半夜醒或躺床逾 20 分鐘無睡意（唔准望鐘，憑體感煩躁判斷），必須起身去客廳微光坐低，有睡意先回床，切斷「床＝清醒掙扎」反射。'
        },
        {
          title: '3. 按分型派發 4 套唔同非呼吸干預',
          desc: '入睡反芻派發「Cognitive Shuffling 認知洗牌」、夜醒派發「微光離床指引」、軀體緊繃派發「Jacobsen 漸進肌力鬆弛 (PMR)」、輪班派發「末梢散熱相移」。'
        }
      ],
      workflowSteps: [
        { step: '01', title: '黃昏清倉＋計睡眠窗', desc: '下午停咖啡因，睡前 3 小時清走公事雜念，未到「處方鐘數」嚴禁上床。' },
        { step: '02', title: '蓋機純黑對應干預', desc: '按你分型聽認知洗牌／肌肉收放或 20 分鐘離床指引（無須做呼吸）。' },
        { step: '03', title: '朝早寫日記動態調窗', desc: '輸入昨晚實睡與躺床時間，SE ≥ 85% 自動擴大睡眠窗 15 分鐘。' }
      ],
      questions: [
        {
          id: 'cbti_subtype',
          type: 'choice',
          kicker: 'CBT-I 分型問診 1 / 4・失眠主型態（決定核心處方）',
          title: '你現時最核心嘅睡眠問題屬於邊一種？',
          whyAsk: 'AASM 臨床上「入睡潛伏期延長 (SOL > 45m)」、「夜醒維持困難 (WASO > 30m)」與「相移型」所用之行為處方完全唔同。',
          options: [
            {
              label: '入睡困難反芻型：攤落床超過 45 分鐘、個腦自動開會停唔到',
              subtypeId: 'cbti_rumination',
              mirrorTag: '入睡潛伏期過長 ＋ 前額葉認知反芻'
            },
            {
              label: '睡眠維持中斷型：瞓著咗但半夜 2–4 點醒咗，醒後逾 30 分鐘瞓唔返',
              subtypeId: 'cbti_maintenance',
              mirrorTag: '睡眠維持中斷 (WASO) ＋ 床鋪焦慮條件反射'
            },
            {
              label: '高躺床低效率淺睡型：早早上床瞓足 8–9 粒鐘但全晚發夢似無瞓過',
              subtypeId: 'cbti_efficiency',
              mirrorTag: '過度躺床導致睡眠碎片化 ＋ 軀體警覺殘留'
            },
            {
              label: '輪班／遲睡相移型：凌晨 2–3 點先真正眼瞓，朝早又要極早爬起身',
              subtypeId: 'cbti_delayed',
              mirrorTag: '晝夜節律相移後延 (Delayed Sleep Phase)'
            }
          ]
        },
        {
          id: 'cbti_baseline',
          type: 'cbti_math',
          kicker: 'CBT-I 基線計算 2 / 4・睡眠效率與處方睡眠窗',
          title: '請填寫你過去一星期嘅真實平均睡眠時間（即場計 SE% 處方）',
          whyAsk: '臨床公式：睡眠效率 SE% = (實際睡著時數 ÷ 總躺床時數) × 100%。低於 85% 必須透過縮短躺床時間重建「腺苷睡眠驅力」。'
        },
        {
          id: 'cbti_trap',
          type: 'choice',
          kicker: 'CBT-I 行為陷阱 3 / 4・維持因素',
          title: '你平時最常做以下邊個「自以為幫到瞓覺」嘅動作？',
          whyAsk: '好多人以為早啲上床休息或賴床補眠有益，臨床上呢兩樣正正係維持慢性失眠嘅頭號元兇。',
          options: [
            {
              label: '明明唔眼瞓都晚上 10–11 點早早上床碌手機「等睡意」',
              mirrorTrap: '未眼瞓先上床會直接訓練大腦把床視為「清醒娛樂區」，削弱睡眠驅力。'
            },
            {
              label: '半夜醒咗望見電話顯示幾點，跟住硬攤喺床計仲有幾耐天光',
              mirrorTrap: '夜間睇鐘與硬躺掙扎會令交感神經即時飆升，令原本 5 分鐘清醒變成 2 小時失眠。'
            },
            {
              label: '尋晚瞓得差，第二日放假賴床補眠到中午或傍晚小睡 1 小時',
              mirrorTrap: '日間補眠或賴床會預先消耗當晚腺苷睡意，直接搞垮第二晚入睡能力。'
            },
            {
              label: '擔心「今晚再瞓唔夠聽日開會就實死」，越緊張越逼自己合眼',
              mirrorTrap: '「災難化睡眠念頭」會製造表現焦慮（Sleep Effort），需要黃昏預先重構。'
            }
          ]
        }
      ],
      redFlags: [
        '伴隨嚴重鼻鼾、枕邊人察覺呼吸突然停頓或憋醒（須排除阻塞性睡眠窒息症 OSA）',
        '雙腳靜止或夜晚出現蟻咬、針刺或極度想郁動感（須評估不寧腿綜合症 RLS）',
        '現正長期服用處方安眠藥（如 Zopiclone / Zolpidem / 苯二氮平類，切勿自行突然停藥）',
        '日間開會或揸車時會突然控制唔住「瞬間恰著」（須求醫排除發作性睡病等）'
      ],
      subtypes: {
        cbti_rumination: {
          id: 'cbti_rumination',
          shortLabel: '① 入睡反芻型',
          name: '入睡潛伏期延長・認知反芻型 (SOL > 45m)',
          coreIntervention: '黃昏煩惱清倉 (19:00) ＋ 睡前認知洗牌 (Cognitive Shuffling) ＋ 嚴格延後上床',
          whyNotBreathing: '單靠數呼吸時，你個大腦邏輯區仲得閒繼續諗聽日公事；因此改用「認知洗牌」強佔大腦視覺皮層，同時配合黃昏紙筆泊車。',
          bedtimeChecklist: [
            '晚飯後 19:00 前喺客廳寫低聽日 3 件最煩嘅事＋下一步動作，寫完合上簿（唔准帶入睡房）。',
            '未到處方「最早落床時間」前就算攰都唔好上床，喺暗燈客廳睇紙本書。',
            '上床後用 7 秒認知洗牌語音（純畫面想像），禁止推演邏輯或復盤今日對話。'
          ],
          daytimeRules: [
            '早晨醒後 30 分鐘內接觸戶外自然光 15–20 分鐘，設定 16 小時後褪黑激素定時釋放。',
            '嚴守咖啡因截斷時間（你起床後 8 小時後，即約下午 15:00 後零咖啡濃茶）。'
          ],
          audioSession: {
            title: '睡前「認知洗牌 Cognitive Shuffling」非呼吸盲聽導引',
            durationSec: 240,
            cueType: 'shuffle',
            summary: '每 7 秒粵語報出一個毫無關聯嘅日常靜態畫面，佔用大腦工作記憶切斷公事思考（無須控制呼吸）。',
            steps: [
              { durationMs: 7000, label: '茶餐廳凍檸茶杯面凝結嘅水珠', voice: '茶餐廳玻璃杯外面，一粒粒凍檸茶嘅水珠' },
              { durationMs: 7000, label: '天星小輪靠岸木跳板嘅水波', voice: '天星小輪埋岸時，防撞黑膠上面嘅慢動作水波' },
              { durationMs: 7000, label: '舊書店木書架淡淡紙張氣味', voice: '落雨天舊書店入面，一排排舊紙張同木架' },
              { durationMs: 7000, label: '陽台晾曬乾爽嘅白色棉質恤衫', voice: '太陽底下晾喺陽台，俾微風輕吹嘅白色恤衫' },
              { durationMs: 7000, label: '街角士多玻璃瓶入面嘅波子汽水', voice: '傳統士多冰櫃入面，玻璃樽彈珠汽水向上升嘅細氣泡' },
              { durationMs: 7000, label: '山頂清晨霧氣穿過樹葉嘅微光', voice: '清晨大霧穿過樹梢，慢動作飄過嘅水霧' },
              { durationMs: 7000, label: '木工檯上一疊啱啱刨好嘅木屑', voice: '木工檯面上捲曲起嚟、帶住松木香氣嘅薄木屑' }
            ]
          },
          curriculum: [
            { phase: 'Week 1｜建立睡眠債與清倉習慣', nights: ['N1 執行處方落床時間 ＋ 黃昏寫完煩惱紙', 'N2 實戰認知洗牌 (Cognitive Shuffling)', 'N3 清理睡房內所有時鐘與藍光充電燈', 'N4 練習「20 分鐘未瞓即離床」第一晚'] },
            { phase: 'Week 2｜鞏固 SE ≥ 85% 並逐步擴窗', nights: ['N5–N7 朝早寫日記計 SE%，戒除日間補眠', 'N8 識別並反駁「瞓少兩粒鐘聽日會死」災難念頭', 'N9–N11 如 SE ≥ 85% 將落床時間提早 15 分鐘', 'N12–N14 確立長期穩定睡眠窗與防復發守則'] }
          ]
        },
        cbti_maintenance: {
          id: 'cbti_maintenance',
          shortLabel: '② 半夜醒 WASO 型',
          name: '睡眠維持中斷・半夜易醒型 (WASO > 30m)',
          coreIntervention: 'Bootzin 20 分鐘刺激控制離床法 ＋ 嚴禁睇鐘 ＋ 睡眠限制濃縮深度睡眠',
          whyNotBreathing: '半夜醒咗硬攤喺床度「靠呼吸逼自己瞓返」，反而教識大腦「床＝凌晨焦慮戰場」。臨床黃金標準係縮短總躺床時間（提升睡眠連續性）＋ 超過 20 分鐘清醒即無壓力離床。',
          bedtimeChecklist: [
            '睡前把手機擺出伸手摸唔到嘅距離（完全遮蓋時鐘顯示，半夜醒覺嚴禁睇幾點）。',
            '半夜醒後感覺清醒且開始煩躁（體感約 20 分鐘），即披上外套去客廳暗燈梳化坐低。',
            '喺客廳微光睇枯燥紙本書（唔准開電話或食宵夜），直到眼皮重到撐唔住先回睡房。'
          ],
          daytimeRules: [
            '無論昨晚半夜醒咗幾多次，今朝依然準時於固定起床時間落床拉開窗簾。',
            '晚上飲水量集中於睡前 2 小時前完成，減少夜尿打斷深睡週期。'
          ],
          audioSession: {
            title: '凌晨醒覺 20 分鐘「無壓力離床刺激控制」語音導引',
            durationSec: 180,
            cueType: 'stimulus',
            summary: '當半夜醒咗唔知點算：唔好睇鐘，聽住呢段 3 分鐘指引平靜判斷留床定離床。',
            steps: [
              { durationMs: 12000, label: '第一步：立即停止望時間同計數', voice: '你啱啱醒咗，但千祈唔好望電話幾點。仲有幾耐天光係無意義嘅數字，只會刺激腎上腺素。' },
              { durationMs: 15000, label: '第二步：檢視身體有冇開始煩躁掙扎', voice: '靜靜攤住觀察 5 分鐘。如果你感覺仲係好眼瞓好重，繼續留喺床交俾張床托住。' },
              { durationMs: 15000, label: '第三步：體感逾 20 分鐘清醒即果斷離床', voice: '如果已經開始眼光光甚至覺得忟憎，請即刻起身披衫去客廳開一盞最暗嘅座檯燈。' },
              { durationMs: 15000, label: '第四步：微光閱讀等「睡意海浪」返嚟', voice: '坐喺客廳睇幾頁悶書或者疊衫，唔准玩電話。等眼皮再次重到合埋，先至返入房瞓，呢個叫重建條件反射。' }
            ]
          },
          curriculum: [
            { phase: 'Week 1｜濃縮睡眠驅力消除碎片醒覺', nights: ['N1–N2 嚴格執行最小安全睡眠窗（消除過長躺床）', 'N3 睡房零時鐘計劃（遮蓋電話與鬧鐘面）', 'N4 客廳「微光離床角」預先佈置好薄氈與悶書'] },
            { phase: 'Week 2｜重建連續深睡週期', nights: ['N5–N7 半夜醒覺不掙扎離床實戰', 'N8–N10 檢視 WASO 總清醒分鐘數下跌趨勢', 'N11–N14 睡眠效率 ≥ 85% 後每週穩步加回 15 分鐘'] }
          ]
        },
        cbti_efficiency: {
          id: 'cbti_efficiency',
          shortLabel: '③ 低效淺睡型',
          name: '過度躺床・高碎片低效率型 (SE < 75%)',
          coreIntervention: '即時砍減過度躺床時數 ＋ Jacobsen 漸進式肌肉收緊—放軟掃描 (PMR)',
          whyNotBreathing: '你唔係瞓唔夠時間，而係把「5.5 小時嘅睡眠攤薄喺 9 小時裡面」，令深層慢波睡眠消失。同時軀體隱性緊張令你成晚停留喺 N1/N2 淺睡期。',
          bedtimeChecklist: [
            '即刻停用「今晚攰就晚上 10 點去攤喺床」習慣，嚴格等到處方延後鐘數先上床。',
            '只有睡覺先可以上床（嚴禁喺床上睇劇、用 Laptop 覆 Email 或食零食）。',
            '上床後執行 Jacobsen 漸進肌力鬆弛 (PMR)：逐組肌肉收緊 4 秒 ➔ 徹底卸力 8 秒。'
          ],
          daytimeRules: [
            '日間午睡嚴格禁止（如極度疲倦最多於 14:00 前設鬧鐘小睡 15 分鐘）。',
            '傍晚 18:00 前做 20 分鐘輕量快步走，增加核心體溫升降幅度促進深睡。'
          ],
          audioSession: {
            title: 'Jacobsen 漸進式肌肉收緊—放軟掃描 (PMR｜非呼吸練習)',
            durationSec: 240,
            cueType: 'pmr',
            summary: '系統性由腳趾到肩面「主動微用力收緊 4 秒 ➔ 徹底放軟 8 秒」，解除淺睡肌電殘留。',
            steps: [
              { durationMs: 5000, label: '腳掌與腳趾向下捲曲收緊 5 秒', voice: '保持自然呼吸，將兩隻腳趾輕輕向下捲曲用力，感受到小腿輕微拉緊' },
              { durationMs: 9000, label: '徹底放軟雙腿沉入床褥 9 秒', voice: '即刻放晒力！感受腳掌同小腿變暖變重，對比啱啱緊同而家鬆嘅分別' },
              { durationMs: 5000, label: '臀部與大腿微微夾緊 5 秒', voice: '雙腿大腿同臀部微微夾緊用力 5 秒，上身唔好跟住用力' },
              { durationMs: 9000, label: '完全卸力放軟下半身 9 秒', voice: '徹底放開！成對大腿重甸甸貼實張床' },
              { durationMs: 5000, label: '雙手握拳連帶前臂微收緊 5 秒', voice: '雙手輕輕握拳 5 秒，感受前臂肌肉收縮' },
              { durationMs: 9000, label: '張開手指軟淋淋放落床單 9 秒', voice: '鬆開雙拳，手指自然微曲放軟' },
              { durationMs: 5000, label: '雙肩向耳仔縮高 5 秒', voice: '兩邊膊頭輕輕向上縮高少少，維持 5 秒' },
              { durationMs: 9000, label: '徹底跌落床褥鬆開面頰 9 秒', voice: '一下子跌晒落嚟！順便鬆開眉心同上下排牙齒' }
            ]
          },
          curriculum: [
            { phase: 'Week 1｜去蕪存菁，把淺睡濃縮成深睡', nights: ['N1–N3 砍減多餘躺床時間至實睡時數', 'N4 實行床鋪功能單一化（不躺床滑手機）'] },
            { phase: 'Week 2｜深化慢波睡眠比例', nights: ['N5–N8 Jacobsen PMR 軀體肌電釋放訓練', 'N9–N14 追蹤朝早清醒度，SE > 88% 方逐步加時'] }
          ]
        },
        cbti_delayed: {
          id: 'cbti_delayed',
          shortLabel: '④ 遲睡相移型',
          name: '晝夜節律後延／輪班錯位型 (Delayed Phase)',
          coreIntervention: '起床時刻 30 分鐘內強光錨定 ＋ 睡前 90 分鐘熱水澡散熱降溫法',
          whyNotBreathing: '你個生理時鐘比香港標準時間慢咗 2–3 小時，凌晨 12 點體內褪黑激素根本未分泌，呢個時候喺床上數呼吸只會越數越沮喪！必須靠「光線＋核心體溫」把生理時鐘撥前。',
          bedtimeChecklist: [
            '處方落床前 90 分鐘先沖一個 40°C 熱水涼（或浸腳），出浴室後室溫較涼令核心體溫急速下降，誘發生理睡意。',
            '睡前 2 小時配戴防藍光眼鏡或全屋轉用 < 30 勒克斯暖黃低矮座檯燈。',
            '以「每 2 日提早 15 分鐘」嘅漸進節奏把生理時鐘撥早，切忌一次過提早 3 小時硬瞓。'
          ],
          daytimeRules: [
            '最關鍵一步：朝早鬧鐘一響，無論幾眼瞓即刻去窗邊或落街食早餐曬戶外陽光 20 分鐘（室內燈光亮度唔夠）。',
            '朝早 1 小時內食含蛋白質早餐，向肝臟與腸道發出「日間開始」生理訊號。'
          ],
          audioSession: {
            title: '收工／遲睡降核心體溫與感官落閘導引',
            durationSec: 210,
            cueType: 'winddown',
            summary: '配合沖涼後手腳散熱降溫窗口，進行由外而內嘅視覺與聽覺感官撤離（不強迫呼吸）。',
            steps: [
              { durationMs: 14000, label: '確認手腳微暖正協助核心體溫下降', voice: '你沖完熱水涼或者浸完腳之後，血液流去手掌同腳板幫身體散熱，大腦溫度正準備進入夜間睡眠狀態。' },
              { durationMs: 14000, label: '關閉所有頭頂白光，進入感官低刺激區', voice: '反轉電話蓋低。聽住屋企冷氣機或者夜雨嘅低沉聲響，唔使刻意去捉摸任何想法。' },
              { durationMs: 14000, label: '視線喺黑暗中放鬆眼肌對焦', voice: '雖然合埋眼，感受眼球背後嘅肌肉由日間睇螢幕嘅對焦狀態，慢慢鬆開向兩邊散落嚟。' },
              { durationMs: 14000, label: '容許身體跟隨自然節律逐吋重落去', voice: '今日比前日已經提早咗少少，唔使求完美，交俾生理時鐘自己接手。' }
            ]
          },
          curriculum: [
            { phase: 'Week 1｜朝早光線錨定撥快生理鐘', nights: ['N1–N3 固定起床＋戶外晨光 20 分鐘（核心關鍵）', 'N4–N7 睡前 90 分鐘熱浴降核溫＋夜燈減藍光'] },
            { phase: 'Week 2｜每兩日漸進前移 15 分鐘', nights: ['N8–N11 穩定提早落床 30–45 分鐘', 'N12–N14 週末維持 ±30 分鐘起床差距防社交時差'] }
          ]
        }
      }
    },

    /* =========================================================================
       SPECIALTY 2: TCM《中醫內科學・不寐》FOUR DISTINCT SYNDROMES (OPPOSITE RULES!)
       ========================================================================= */
    tcm: {
      id: 'tcm',
      shortName: '中醫《不寐》四證辨證專科',
      badge: '《中醫內科學・不寐》四證辨證 × 經絡外治穴位 × 食療禁忌',
      evidenceRefs: [
        '《中醫內科學・不寐》辨證論治標準分型（肝火擾心證、痰熱擾心／胃不和則臥不安證、心脾兩虛證、心腎不交證）',
        '香港醫管局中醫教研中心外治養生與耳穴（神門、心、肝、脾、腎、皮質下）臨床原則'
      ],
      methodologyTitle: '中醫唔同證型食療同做法完全相反！亂補會越補越失眠',
      methodologyDesc:
        '《中醫內科學》明確將「不寐」分為虛實兩大類、四個主證：例如「肝火擾心」要清肝瀉火推太衝穴（嚴禁飲桂圓紅棗茶！）；而「心脾兩虛」正好相反要補益心脾飲桂圓紅棗（嚴禁飲苦寒廿四味！）；「胃不和則臥不安」則要摩腹消導配右側臥。',
      pillars: [
        {
          title: '1. 四診合參分清虛實寒熱',
          desc: '絕不一套方案走天涯：嚴格問清醒覺時辰、口苦咽乾／胃脹噯氣／心悸神疲／上熱下寒手足心熱。'
        },
        {
          title: '2. 實操外治穴位報數（非呼吸計時）',
          desc: '分別配對「太衝推瀉 60 下」、「中脘摩腹 50 圈＋豐隆穴」、「神門旋補＋三陰交」、或「勞宮搓湧泉 100 下至發熱」。'
        },
        {
          title: '3. 專屬藥食同源茶飲 ＋ 相反禁忌',
          desc: '直接列明對應體質之日常茶飲配伍、泡腳水溫（38°C vs 40°C 加生薑）及絕對唔可以亂飲嘅地雷。'
        }
      ],
      workflowSteps: [
        { step: '01', title: '日間茶飲＋避開禁忌', desc: '按證型揀啱菊花決明茶定桂圓紅棗茶，唔再亂飲涼茶。' },
        { step: '02', title: '睡前外治穴位／摩腹', desc: '看圖找準穴位，跟蓋機語音報數做推按或擦湧泉（非呼吸）。' },
        { step: '03', title: '朝早補錄口乾／胃脹', desc: '追蹤舌象與眠質變化，滿 14 晚接駁診所註冊中醫把脈。' }
      ],
      questions: [
        {
          id: 'tcm_syndrome',
          type: 'choice',
          kicker: '中醫辨證 1 / 4・核心證候群（決定對應證型處方）',
          title: '以下邊一組身體症狀最貼近你現時嘅失眠表現？',
          whyAsk: '此題直接區分《中醫內科學》「肝火、痰熱胃不和、心脾兩虛、心腎不交」四大核心證型，配對完全唔同嘅穴位與食療。',
          options: [
            {
              label: '急躁易怒、胸脅脹悶、口苦咽乾、凌晨 1–3 點（丑時）多夢驚醒',
              subtypeId: 'tcm_liver_fire',
              mirrorTag: '肝鬱化火・肝火擾心（實火證）'
            },
            {
              label: '常食宵夜或胃口唔順、睡前胃脹噯氣、頭重胸悶痰多、翻來覆去（胃不和則臥不安）',
              subtypeId: 'tcm_stomach_phlegm',
              mirrorTag: '食滯痰熱・胃不和則臥不安（痰熱證）'
            },
            {
              label: '思慮過度、多夢易醒、心悸健忘、面色偏淡白、日間神疲乏力易大便溏',
              subtypeId: 'tcm_heart_spleen',
              mirrorTag: '心脾兩虛・氣血不足（虛證）'
            },
            {
              label: '熬夜耗神、頭面或手腳心煩熱（五心煩熱）但對腳冰凍、腰痠耳鳴口乾',
              subtypeId: 'tcm_heart_kidney',
              mirrorTag: '心腎不交・陰虛火旺（上熱下寒證）'
            }
          ]
        },
        {
          id: 'tcm_hour',
          type: 'choice',
          kicker: '中醫辨證 2 / 4・子午流注醒覺時辰',
          title: '你通常喺邊個時辰最難睡或無故醒覺？',
          whyAsk: '經氣按時辰流注十二經脈，結合主證更能確認病位屬心、肝、脾胃定腎。',
          options: [
            { label: '亥子時（22:00–01:00｜三焦及膽經）入睡困難，精神亢奮' },
            { label: '丑時（01:00–03:00｜肝經當令）突然醒覺，心煩多夢' },
            { label: '寅時（03:00–05:00｜肺經當令）早醒難再眠，覺得胸悶或氣短' },
            { label: '徹夜淺睡頻醒，睡醒依然疲倦似未曾休息' }
          ]
        },
        {
          id: 'tcm_mistake',
          type: 'choice',
          kicker: '中醫辨證 3 / 4・調補或寒涼誤區',
          title: '過去有冇試過自行飲用以下養生飲品反而瞓得仲差？',
          whyAsk: '臨床常見「熱底飲桂圓紅棗生痱滋」或「寒底飲涼茶半夜頻尿」，必須先排雷。',
          options: [
            {
              label: '飲過廿四味／夏枯草／寒涼龜苓膏想清熱，結果半夜頻尿手腳更凍',
              mirrorTrap: '正氣受寒易傷脾腎陽氣，虛火反而更難引歸下焦。'
            },
            {
              label: '飲過桂圓紅棗茶／花膠／溫燥補品，結果喉嚨痛生痱滋仲難入睡',
              mirrorTrap: '體內有肝火或痰濕積滯時胡亂溫補，無異於火上加油。'
            },
            {
              label: '食完大量消滯茶或宵夜飲凍檸檬茶／奶蓋，夜晚個胃頂住頂足成晚',
              mirrorTrap: '生冷甜膩傷脾助濕生痰，直接導致「胃不和則臥不安」。'
            },
            {
              label: '淨係買過褪黑激素或助眠糖，完全無針對體質寒熱調理',
              mirrorTrap: '未分清虛實寒熱，外源保健品難以令陽氣自然潛藏入陰。'
            }
          ]
        }
      ],
      redFlags: [
        '失眠伴隨明顯胸痛壓迫感、呼吸困難或夜間喘息憋醒（須立即西醫急症／專科排查）',
        '持續超過 1 個月體重無故暴跌、嚴重盜汗或情緒極度低落（須盡快求醫診治）',
        '正在服用中藥或西藥抗凝血藥／鎮靜藥者，任何食療茶飲或調藥前必先諮詢註冊醫師'
      ],
      subtypes: {
        tcm_liver_fire: {
          id: 'tcm_liver_fire',
          shortLabel: '① 肝火擾心證',
          name: '肝鬱化火・肝火擾心證（實證・宜疏肝清瀉）',
          coreIntervention: '推瀉足背太衝穴 60 下 ＋ 行間穴 ＋ 清肝花茶 ＋ 嚴禁溫燥補品',
          whyNotBreathing: '肝火旺屬於「實熱鬱結」，唔係安靜數呼吸就散到；必須配合經絡「瀉法」推按肝經原穴「太衝穴」疏泄鬱熱。',
          acupointGuide: '睡前坐喺床邊，用拇指指腹由足背第一、二蹠骨交會凹陷「太衝穴」向腳趾縫「行間穴」方向單向推按，左右腳各推瀉 60 下（微痠脹感為度）。',
          teaFormula: '【日常茶飲參考】杭菊花 5g ＋ 炒決明子 10g ＋ 合歡花 5g，沸水焗 10 分鐘（日間或晚飯前飲，脾胃虛寒易肚瀉者減決明子）。',
          contraindication: '⛔ 嚴格禁忌：絕不可飲桂圓紅棗茶、薑茶、人參或羊肉補湯！以免助長肝火令心煩更甚。',
          footbathAndEar: '足浴：38–39°C 微溫水浸至腳踝 10 分鐘即可（水溫忌過熱出大汗傷陰）；線下中醫耳穴選穴：耳神門、肝、膽、皮質下。',
          prepSvg: `<svg viewBox="0 0 320 128" width="100%" height="128"><rect x="6" y="6" width="308" height="116" rx="10" fill="none" stroke="currentColor" stroke-opacity="0.22"/><path d="M58 102 C54 64, 62 34, 84 26 C106 20, 126 38, 128 70 L124 102" fill="none" stroke="currentColor" stroke-opacity="0.55" stroke-width="2"/><path d="M74 34 L74 62 M94 32 L94 64" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.5"/><circle cx="84" cy="64" r="5.5" fill="#D47A49"/><circle cx="84" cy="40" r="4.5" fill="#68967E"/><path d="M84 60 L84 44" stroke="#D47A49" stroke-width="2"/><text x="196" y="42" fill="#D47A49" font-size="12" font-weight="bold">太衝穴 ➔ 行間穴（單向推瀉）</text><text x="196" y="62" fill="currentColor" font-size="12">大腳趾與二趾骨縫凹陷</text><text x="196" y="84" fill="#68967E" font-size="12">由上往下向趾縫推 60 下</text></svg>`,
          audioSession: {
            title: '肝火擾心外治：太衝穴推瀉 ＋ 兩脅鬆解報數引導',
            durationSec: 240,
            cueType: 'acupoint_count',
            summary: '睡前 4 分鐘專注足背太衝向行間推瀉清肝熱，聽木魚節奏報數（毋須控制呼吸）。',
            steps: [
              { durationMs: 12000, label: '定位：摸準左腳背第 1–2 趾骨縫「太衝穴」', voice: '先坐喺床邊屈起左腳，用右手拇指摸準大腳趾同二趾中間骨縫盡頭嘅太衝穴' },
              { durationMs: 25000, label: '左腳太衝向趾縫推瀉 1–30 下', voice: '由上向腳趾縫方向單向推落去，唔好來回擦，跟住木魚節奏做 30 下' },
              { durationMs: 25000, label: '左腳太衝推瀉 31–60 下（感覺微痠熱）', voice: '繼續穩定向下推瀉，感覺穴位微痠就啱，幫肝氣順住向下疏泄' },
              { durationMs: 12000, label: '換右腳背太衝穴定位', voice: '放低左腳，換右手或左手拇指搵右腳太衝穴準備' },
              { durationMs: 25000, label: '右腳太衝向趾縫推瀉 1–30 下', voice: '同樣由上向趾縫單向推瀉 30 下，鬆開兩邊脅肋同緊鎖嘅眉心' },
              { durationMs: 25000, label: '右腳太衝推瀉 31–60 下，之後平躺蓋被', voice: '推完呢最後 30 下，抹乾雙手反轉電話躺低休息，唔使再理節奏' }
            ]
          },
          curriculum: [
            { phase: 'Week 1｜疏肝泄熱・通暢氣機', nights: ['N1–N3 晚晚太衝推瀉各 60 下 ＋ 飲菊花決明子茶', 'N4 亥時前熄電腦停工減肝火來源'] },
            { phase: 'Week 2｜平肝潛陽・鞏固丑時安睡', nights: ['N5–N9 微溫 38°C 足浴 10 分鐘防虛火上浮', 'N10–N14 檢視口苦與丑時驚醒減少，接駁診所把脈／耳穴'] }
          ]
        },

        tcm_stomach_phlegm: {
          id: 'tcm_stomach_phlegm',
          shortLabel: '② 痰熱胃不和證',
          name: '痰熱擾心・胃不和則臥不安證（實證・宜消導化痰）',
          coreIntervention: '睡前 1 小時摩腹 50 圈 ＋ 按揉小腿豐隆穴 ＋ 右側臥位 ＋ 嚴禁宵夜',
          whyNotBreathing: '《黃帝內經》明言「胃不和則臥不安」。胃入面仲頂住未消化嘅宵夜或痰濕，躺平做呼吸只會覺得反胃頂心頂肺！先要消導和胃兼改右側臥。',
          acupointGuide: '① 掌心疊放於肚臍上四寸「中脘穴」，順時針緩慢摩腹 50 圈助胃排空；② 按揉小腿外側正中（外踝尖上 8 寸、脛骨旁開兩指）「豐隆穴」化痰要穴，每邊各 2 分鐘。',
          teaFormula: '【日常茶飲參考】新會陳皮 5g ＋ 雲茯苓 10g ＋ 炒麥芽 10g（或炒山楂 5g），煲 15 分鐘於晚飯後溫服消食化濁。',
          contraindication: '⛔ 嚴格戒律：睡前 3.5 小時嚴禁進食固體宵夜、甜品、凍飲及奶製品！入睡姿勢必採「右側臥微曲膝」（胃幽門在右，助食糜順利排空）。',
          footbathAndEar: '睡前宜行 10 分鐘室溫散步方上床；線下中醫耳穴選穴：脾、胃、神門、三焦、皮質下。',
          prepSvg: `<svg viewBox="0 0 320 128" width="100%" height="128"><rect x="6" y="6" width="308" height="116" rx="10" fill="none" stroke="currentColor" stroke-opacity="0.22"/><ellipse cx="78" cy="64" rx="34" ry="44" fill="none" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.8"/><circle cx="78" cy="48" r="5" fill="#D47A49"/><circle cx="78" cy="76" r="3.5" fill="currentColor" opacity="0.5"/><path d="M62 48 A16 16 0 1 1 68 62" fill="none" stroke="#D47A49" stroke-width="1.8"/><text x="78" y="116" fill="#D47A49" font-size="12" font-weight="bold" text-anchor="middle">中脘順時針摩腹50圈</text><line x1="196" y1="24" x2="196" y2="100" stroke="currentColor" stroke-opacity="0.45" stroke-width="4"/><circle cx="212" cy="62" r="5.5" fill="#68967E"/><text x="236" y="54" fill="#68967E" font-size="12" font-weight="bold">豐隆穴(化痰要穴)</text><text x="236" y="72" fill="currentColor" font-size="12">小腿外側正中肉厚處</text><text x="236" y="92" fill="currentColor" font-size="12">入睡必採：右側臥微屈膝</text></svg>`,
          audioSession: {
            title: '和胃安神外治：中脘順時針摩腹 50 圈 ＋ 豐隆穴報數',
            durationSec: 210,
            cueType: 'acupoint_count',
            summary: '適合晚收工食飽或胃脹失眠：先摩腹順胃氣，再點按化痰要穴豐隆穴，最後右側臥入睡。',
            steps: [
              { durationMs: 12000, label: '準備：仰臥曲膝，雙掌疊放肚臍上四寸「中脘穴」', voice: '先仰臥曲起雙膝放鬆肚皮，兩隻手掌搓暖疊放喺心口對落肚臍對上嘅中脘穴' },
              { durationMs: 35000, label: '順時針輕摩上腹 1–25 圈（助胃氣下行）', voice: '沿順時針方向（左肋落肚臍上右肋）打大圈輕摩 25 圈，動作慢而穩，聽住木魚每圈一拍' },
              { durationMs: 35000, label: '順時針摩腹 26–50 圈，感覺肚腹溫熱咕嚕', voice: '繼續摩多 25 圈，如果聽到肚有輕微水聲或者想打嗝，代表胃氣開始順暢下行' },
              { durationMs: 12000, label: '起身輕按小腿外側正中「豐隆穴」', voice: '用手指按住小腿外側膝頭同腳眼正中間肌肉最豐厚處嘅豐隆穴' },
              { durationMs: 30000, label: '左右小腿豐隆穴各按揉 30 下', voice: '雙手同時按揉兩邊小腿豐隆穴 30 下，化散胸脘痰濁阻滯' },
              { durationMs: 18000, label: '轉向「右側臥位・雙膝微曲」準備入睡', voice: '完成後轉身向右側瞓，微曲雙膝承托住肚腹，胃腑自然順暢排空，安心入睡' }
            ]
          },
          curriculum: [
            { phase: 'Week 1｜截斷宵夜＋消導積滯', nights: ['N1–N3 嚴守睡前 3.5 小時斷固體食物 ＋ 摩腹 50 圈', 'N4 改用陳皮茯苓麥芽茶替換凍甜飲'] },
            { phase: 'Week 2｜化痰寧心・穩固胃腸節律', nights: ['N5–N9 持續右側臥與豐隆／足三里外治', 'N10–N14 檢視晨起口膩與多夢改善，接駁診所健脾化痰調理'] }
          ]
        },

        tcm_heart_spleen: {
          id: 'tcm_heart_spleen',
          shortLabel: '③ 心脾兩虛證',
          name: '心脾兩虛・氣血不足證（虛證・宜補益養血）',
          coreIntervention: '神門＋三陰交旋揉補法 ＋ 桂圓紅棗蓮子養血茶 ＋ 生薑溫足浴 ＋ 嚴禁涼茶',
          whyNotBreathing: '心脾兩虛係「血不養心、神無所歸」，患者本身氣血不足易心悸易醒，切忌做大幅度耗氣深呼吸或飲涼茶瀉火！必須溫養氣血。',
          acupointGuide: '① 腕橫紋小指側「神門穴」溫和順時針輕揉補法各 2 分鐘；② 內腳眼直上四指（三寸）脛骨後緣「三陰交穴」＋ 膝下「足三里」按揉補益脾血。',
          teaFormula: '【日常食療參考】桂圓肉 8g ＋ 去核紅棗 3 枚 ＋ 去芯蓮子 10g ＋ 百合 8g 溫水煲 20 分鐘（下午茶或晚飯後溫飲養心脾，感冒發燒停服）。',
          contraindication: '⛔ 嚴格禁忌：嚴禁飲廿四味、夏枯草、苦丁茶、生冷沙律或空腹濃綠茶！以免更傷脾陽令氣血生化不足。',
          footbathAndEar: '足浴：40°C 溫水加入拍扁生薑 3 片浸腳 12–15 分鐘，微暖即止（忌大汗）；線下中醫耳穴選穴：心、脾、神門、皮質下。',
          prepSvg: `<svg viewBox="0 0 320 128" width="100%" height="128"><rect x="6" y="6" width="308" height="116" rx="10" fill="none" stroke="currentColor" stroke-opacity="0.22"/><path d="M26 48 L110 44 L134 34 L138 72 L110 76 L26 80" fill="none" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.8"/><circle cx="108" cy="70" r="5" fill="#D47A49"/><text x="86" y="102" fill="#D47A49" font-size="12" font-weight="bold" text-anchor="middle">神門穴（溫揉補法）</text><path d="M210 24 L210 96 L248 106" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="2"/><circle cx="216" cy="84" r="6" fill="none" stroke="currentColor" stroke-opacity="0.5"/><circle cx="212" cy="54" r="5.5" fill="#68967E"/><text x="242" y="48" fill="#68967E" font-size="12" font-weight="bold">三陰交穴</text><text x="248" y="66" fill="currentColor" font-size="12">內踝尖上四橫指</text><text x="248" y="84" fill="currentColor" font-size="12">補益肝脾腎血氣</text></svg>`,
          audioSession: {
            title: '心脾兩虛溫養外治：神門 ＋ 三陰交輕揉補法報數',
            durationSec: 210,
            cueType: 'acupoint_count',
            summary: '柔和溫養不耗氣：先揉內踝「三陰交」養血安脾，再揉腕側「神門」安神定悸。',
            steps: [
              { durationMs: 12000, label: '定位：內腳眼最高點向上擺四隻手指搵「三陰交」', voice: '先將四隻手指並排擺喺左腳內踝尖上面，手指邊緣對住小腿骨後方嘅痠軟點就係三陰交' },
              { durationMs: 36000, label: '輕柔打圈旋揉左右三陰交（各 30 秒・補法）', voice: '力度要溫柔均勻，順時針打圈輕揉三陰交，幫脾經同血脈生出溫暖歸藏感' },
              { durationMs: 12000, label: '上移至手腕橫紋小指側凹陷「神門穴」', voice: '而家反轉電話蓋低，拇指輕輕放喺左手腕小指側凹陷嘅神門穴' },
              { durationMs: 36000, label: '溫和按揉神門穴（感覺心跳穩定下來）', voice: '唔使大力壓，用指腹好似呵護咁輕輕旋揉神門穴，心慌心悸感會慢慢靜落嚟' },
              { durationMs: 24000, label: '雙掌輕輕交疊放於肚臍溫養氣海', voice: '做完後將溫暖嘅手掌疊放喺肚臍下方，自然微微呼吸，安心入睡' }
            ]
          },
          curriculum: [
            { phase: 'Week 1｜溫養脾陽・停止耗神', nights: ['N1–N3 生薑溫水足浴 ＋ 神門／三陰交輕揉', 'N4 下午開始飲桂圓紅棗蓮子養血茶（戒凍飲）'] },
            { phase: 'Week 2｜血足神歸・減少多夢易醒', nights: ['N5–N9 晚飯八分飽忌過勞思慮', 'N10–N14 檢視神疲心悸改善，接駁中醫內科健脾補血方案'] }
          ]
        },

        tcm_heart_kidney: {
          id: 'tcm_heart_kidney',
          shortLabel: '④ 心腎不交證',
          name: '心腎不交・陰虛火旺／上熱下寒證（虛火・宜交通心腎）',
          coreIntervention: '「勞宮擦湧泉 100 下」至腳心發熱 ＋ 太溪穴 ＋ 酸棗仁麥冬茶 ＋ 忌熬夜辛辣',
          whyNotBreathing: '長期熬夜耗傷腎陰，令上面「心火獨亢」、下面「腎水不足腳凍」。純粹用口呼吸無辦法暖返對冰腳！臨床最經典有效嘅外治係「水火既濟・勞宮擦湧泉法」。',
          acupointGuide: '① 臨睡坐起，用左手掌心「勞宮穴」來回急擦右腳底前 1/3 凹陷「湧泉穴」100 下至腳心發熱，換邊再擦 100 下（心火下交於腎水）；② 輕揉內踝後與跟腱之間「太溪穴」滋腎陰。',
          teaFormula: '【日常養陰參考】炒酸棗仁（必須搗碎）10g ＋ 桑椹子 8g ＋ 麥冬 6g ＋ 百合 8g 慢煮 20 分鐘溫飲滋陰安神。',
          contraindication: '⛔ 嚴格禁忌：嚴禁深夜追劇耗目（久視傷血陰）、忌麻辣火鍋煎炸、忌濃烈酒精！切忌用高溫電熱毯焗乾津液。',
          footbathAndEar: '先用 40°C 熱水浸腳 10 分鐘後即時抹乾擦湧泉；線下中醫耳穴選穴：心、腎、神門、交感、內分泌。',
          prepSvg: `<svg viewBox="0 0 320 128" width="100%" height="128"><rect x="6" y="6" width="308" height="116" rx="10" fill="none" stroke="currentColor" stroke-opacity="0.22"/><ellipse cx="76" cy="64" rx="26" ry="44" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.8"/><circle cx="76" cy="48" r="6" fill="#D47A49"/><text x="150" y="38" fill="#D47A49" font-size="12" font-weight="bold">湧泉穴（足底前 1/3 凹陷）</text><text x="150" y="56" fill="currentColor" font-size="12">手心「勞宮穴」急擦腳心</text><text x="150" y="74" fill="#68967E" font-size="12" font-weight="bold">左右各 100 下至腳底發熱</text><text x="150" y="96" fill="currentColor" font-size="12">「心火下降・腎水上濟」水火既濟</text></svg>`,
          audioSession: {
            title: '交通心腎經典外治：「勞宮擦湧泉 100 下」語音節拍引導',
            durationSec: 210,
            cueType: 'acupoint_count',
            summary: '唔係呼吸操！全程聽住清脆木魚節拍，用手掌心擦熱兩邊腳底湧泉穴，即刻改善頭熱腳凍。',
            steps: [
              { durationMs: 12000, label: '準備：坐喺床邊把右腳架上左大腿，露出腳底「湧泉穴」', voice: '先將右腳腳眼放喺左邊大脾上面，用左手掌心對準腳板底前三分一嘅人字紋凹陷位「湧泉穴」' },
              { durationMs: 32000, label: '左手掌心急擦右腳湧泉穴 1–50 下', voice: '跟住木魚拍子來回快速摩擦湧泉穴 50 下，感覺手心同腳板慢慢發暖' },
              { durationMs: 32000, label: '左手掌心急擦右腳湧泉穴 51–100 下（微熱透入腳心）', voice: '繼續擦多 50 下直到腳心滲出暖意，呢個叫引心火下行溫煦腎水' },
              { durationMs: 12000, label: '換左腳架上右大脾，右手掌心對準左湧泉穴', voice: '放下右腳，將左腳架上嚟，右手掌心準備對準左邊湧泉穴' },
              { durationMs: 32000, label: '右手掌心急擦左腳湧泉穴 1–50 下', voice: '同樣節奏來回摩擦 50 下，唔好聳高膊頭' },
              { durationMs: 32000, label: '右手急擦 51–100 下，之後著好襪躺平入睡', voice: '完成後感受兩隻腳板暖笠笠，即刻反轉電話躺落被竇，心腎相交好快入睡' }
            ]
          },
          curriculum: [
            { phase: 'Week 1｜引熱下行・補救足冷頭熱', nights: ['N1–N4 晚晚溫水浸腳後即擦湧泉左右各 100 下', 'N5 炒酸棗仁麥冬百合養陰茶配 23:30 前熄燈護目'] },
            { phase: 'Week 2｜滋陰降虛火・穩定深睡', nights: ['N6–N10 按揉太溪穴與湧泉聯動', 'N11–N14 檢視五心煩熱與耳鳴改善，接駁診所滋陰清熱調理'] }
          ]
        }
      }
    },

    /* =========================================================================
       SPECIALTY 3: PHYSIOTHERAPY ERGONOMICS, PILLOW LOFT & BIOMECHANICS
       ========================================================================= */
    physio: {
      id: 'physio',
      shortName: '物理治療痛症與睡眠工學專科',
      badge: '香港骨科及物理治療睡眠工學 × 枕高夾枕處方 × 床邊減壓',
      evidenceRefs: [
        'Kim SH et al. (PMC8544534) — Ergonomic Consideration in Pillow Height & Cervical Spine Cobb Angle (10 cm / 頸弧承托基準)',
        '香港醫管局／骨科專科《瞓捩頸（急性頸椎關節周圍炎）及腰背睡姿保養》臨床指引（仰睡膝下墊枕、側睡雙膝夾枕、起床三步曲及神經根壓迫紅旗警號）'
      ],
      methodologyTitle: '痛症引致失眠：唔換啱枕高同夾枕擺位，做幾多呼吸都會半夜痛醒',
      methodologyDesc:
        '頸痛、肩夾擠手痺同晨起腰僵，絕大部份源自「枕頭過高/懸空、側睡肩臂前傾拉扯臂叢神經、或腰椎懸空令髂腰肌成晚抽緊」。本系統按你痛症部位計出精準睡姿擺位、枕頭厚度（8–10cm vs 11–14cm）、抱枕／膝下枕方案及床邊復康微動作。',
      pillars: [
        {
          title: '1. 精準寢具人體工學處方 (cm 級)',
          desc: '仰睡頸窩 vs 側睡肩寬需要完全唔同枕高，附毛巾捲 DIY 補救頸弧方法，唔使盲目買過千蚊枕頭。'
        },
        {
          title: '2. 夾枕／膝下枕中立位圖解',
          desc: '側睡手臂抱枕防壓死肩峰；腰背痛者必加雙膝夾枕或膝下薄枕即時卸除腰大肌與盆骨扭力。'
        },
        {
          title: '3. 睡前 5 分鐘非負重減壓微動作',
          desc: '針對性進行「水平收下巴 Chin-Tuck」、「胸小肌門框伸展」、「骨盆後傾貼床」或「咬肌鬆解」（零呼吸套路）。'
        }
      ],
      workflowSteps: [
        { step: '01', title: '10 秒擺好枕與夾枕', desc: '按處方塞好頸弧捲毛巾、膝下墊枕或胸前抱枕。' },
        { step: '02', title: '跟語音報數做微動作', desc: '5 分鐘完成水平收下巴／骨盆後傾／咬肌鬆解即停。' },
        { step: '03', title: '朝早 VAS 痛楚追蹤', desc: '記低 0–10 分晨僵變化並用「側身起床三步曲」落床。' }
      ],
      questions: [
        {
          id: 'physio_region',
          type: 'choice',
          kicker: '力學分診 1 / 4・痛症干擾部位（決定工學與動作處方）',
          title: '睡眠期間或朝早醒來，邊個部位嘅痛楚／麻痺最影響你？',
          whyAsk: '頸源落枕、側睡肩痺、腰椎前凸扯痛同顳顎磨牙各自對應完全唔同嘅枕頭高度、夾枕部位及物理動作。',
          options: [
            {
              label: '頸後僵痛／反覆「瞓捩頸（落枕）」／後尾枕扯住頭痛',
              subtypeId: 'physio_cerical_fix',
              mirrorTag: '頸椎生理弧失承托 ＋ 急性／慢性枕下肌攣縮'
            },
            {
              label: '側睡壓住邊邊膊頭就痛醒、手臂或手指有時麻痺／冤痛',
              subtypeId: 'physio_shoulder',
              mirrorTag: '側睡肩峰受壓夾擠 ＋ 胸小肌拉扯臂叢神經'
            },
            {
              label: '腰背下段懸空抽緊、半夜轉身痛醒，朝早落床嗰幾步腰好「梗」',
              subtypeId: 'physio_lumbar',
              mirrorTag: '腰椎過度前凸 ＋ 髂腰肌緊縮／床褥承托失衡'
            },
            {
              label: '夜晚無意識磨牙／咬實牙骹，起身兩邊腮骨同太陽穴痠痛',
              subtypeId: 'physio_tmj',
              mirrorTag: '顳顎關節 (TMJ) 壓力負荷 ＋ 咬肌過度緊張'
            }
          ]
        },
        {
          id: 'physio_posture',
          type: 'choice',
          kicker: '力學分診 2 / 4・主要睡姿習慣',
          title: '你入睡時超過 7 成時間係採用邊種睡姿？',
          whyAsk: '仰睡與側睡所需枕頭壓實高度相差成 4–5 cm，如果同一個枕頭又仰又側往往其中一個姿勢必然出事。',
          options: [
            { label: '仰睡為主（有時覺得條頸頂高咗或後腦向後仰）' },
            { label: '側睡為主（會將隻手攝入枕頭底或壓住下面邊膊頭）' },
            { label: '成日俯睡（趴住頭擰埋一邊瞓）或全晚不停反身搵舒服位' },
            { label: '半坐靠住床頭玩完電話直接滑落嚟瞓' }
          ]
        },
        {
          id: 'physio_habit',
          type: 'choice',
          kicker: '力學分診 3 / 4・過往處理誤區',
          title: '之前出現夜間痛醒或瞓捩頸時，你通常點處理？',
          whyAsk: '急性落枕或椎間盤受壓時「強行自己扭頸喀喀聲」或「大力用筋膜槍打頸」係極危險嘅加劇主因。',
          options: [
            {
              label: '用筋膜槍大力震後頸或叫屋企人大力捽痛位',
              mirrorTrap: '頸椎血管神經密集，筋膜槍與暴力按壓會誘發保護性肌肉痙攣甚至椎動脈風險。'
            },
            {
              label: '買過隻成千幾蚊硬記憶枕，但依然唔合自己肩寬與頸弧',
              mirrorTrap: '買貴枕頭但未按睡姿調整高度及無加上「膝枕／抱枕」分散旋轉力，一樣痛醒。'
            },
            {
              label: '試過猛力轉頭拉筋想拉鬆佢，點知拉完仲梗甚至扯痛上頭',
              mirrorTrap: '受刺激關節最忌極限牽拉，應先溫熱敷再做輕度等長穩定微動作。'
            },
            {
              label: '無點理，只係貼止痛貼頂住等佢自己好',
              mirrorTrap: '睡姿與日間電腦高度一日唔改，頸腰微創傷每晚重複發生。'
            }
          ]
        }
      ],
      redFlags: [
        '手臂、前臂或手指持續出現放射狀麻痺、針刺電擊感或握力變弱（須排除頸椎間盤突出壓迫神經根）',
        '雙腳行路突發不穩、手部精細扣鈕動作變笨拙或大細便控制異常（頸椎脊髓受壓緊急警號，應立即求醫）',
        '腰痛伴隨下肢坐骨神經放射麻痛或發燒（應由骨科醫生及註冊物理治療師先作影像與臨床評估）'
      ],
      subtypes: {
        physio_cerical_fix: {
          id: 'physio_cerical_fix',
          shortLabel: '① 頸源落枕型',
          name: '頸源性夜間痛與反覆「瞓捩頸」落枕型',
          coreIntervention: '仰睡壓實 8–10cm 頸弧毛巾承托 ＋ 溫熱敷 ＋ 水平收下巴 Chin-Tuck 8 次',
          whyNotBreathing: '單靠呼吸鬆唔到物理結構懸空！如果後頸椎弧無被承托，你每晚頭顱 5kg 重量會繼續拉傷枕下肌同頸小關節。',
          ergonomicRx: '【枕高與 DIY 承托處方】① 仰睡壓實高度必須維持約 8–10 cm（下巴應與床面呈水平，唔好頂向胸口或向上揚）；② 今晚即做 DIY：將一條洗臉毛巾捲成約手腕粗幼，橫塞入你現有枕頭套最下緣，專托住「頸窩凹位」，令後腦自然落喺低少少嘅位置！③ 嚴禁俯睡扭頸。',
          actionProtocol: '睡前 5 分鐘復康動作：① 若無急性紅腫發熱，先隔乾毛巾溫熱敷後頸 10 分鐘；② 仰臥後腦輕貼枕頭，用「水平收下巴（做雙下巴狀）」輕力維持 5 秒 × 8 次，激活深層頸屈肌關掉後頸代償。',
          prepSvg: `<svg viewBox="0 0 320 132" width="100%" height="132"><rect x="6" y="6" width="308" height="120" rx="10" fill="none" stroke="currentColor" stroke-opacity="0.22"/><line x1="20" y1="92" x2="296" y2="92" stroke="currentColor" stroke-opacity="0.4" stroke-width="2"/><rect x="26" y="68" width="70" height="24" rx="6" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.6"/><circle cx="88" cy="82" r="10" fill="#D47A49" fill-opacity="0.35" stroke="#D47A49" stroke-width="1.8"/><circle cx="56" cy="52" r="15" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M70 58 Q88 62 104 74 L218 74 L274 84" fill="none" stroke="currentColor" stroke-width="2"/><text x="195" y="34" fill="#D47A49" font-size="12" font-weight="bold">DIY 捲毛巾塞入枕套下緣</text><text x="195" y="52" fill="currentColor" font-size="12">頸弧承托壓實高度：8–10 cm</text><text x="195" y="114" fill="#68967E" font-size="12" font-weight="bold">Chin-Tuck 水平微收下巴 5秒×8次</text></svg>`,
          audioSession: {
            title: '物理治療床邊動作：水平收下巴 (Chin-Tuck) ＋ 枕骨定點放鬆',
            durationSec: 210,
            cueType: 'physio_rep',
            summary: '非呼吸練！跟住報數進行 8 次仰臥無痛「水平收下巴」激活深層頸屈肌，消除瞓捩頸風險。',
            steps: [
              { durationMs: 12000, label: '擺位：仰臥確保下巴無向上揚起', voice: '平躺將捲好嘅毛巾托實頸窩，如果覺得下巴依然對住天花板向上揚，可以後腦墊薄少少' },
              { durationMs: 6000, label: '第 1–2 次：輕輕水平收下巴（似擠出雙下巴）維持 5 秒', voice: '唔好抬起個頭離枕！好似做雙下巴咁輕輕將下巴水平向後推向枕頭，維持 5 秒' },
              { durationMs: 7000, label: '徹底放軟下巴，感覺頸後拉長', voice: '放鬆歸位 7 秒。有輕微頸後拉長感係正常，如果有刺痛或手痺即刻停' },
              { durationMs: 6000, label: '第 3–4 次：水平收下巴 5 秒（用兩成輕力就夠）', voice: '再用兩成輕力水平收下巴維持 5 秒，膊頭唔好聳起' },
              { durationMs: 7000, label: '徹底放鬆歸位 7 秒', voice: '放軟歸位 7 秒，深層頸肌已經開始幫你穩定頸椎' },
              { durationMs: 6000, label: '第 5–6 次：水平收下巴 5 秒', voice: '第 5 組，輕力水平向後收下巴 5 秒' },
              { durationMs: 7000, label: '放鬆並上下牙齒分開 2 毫米', voice: '放開休息 7 秒，順便鬆開牙骹' },
              { durationMs: 6000, label: '最後 2 次：輕柔水平微收 5 秒', voice: '最後兩下極輕力穩定收下巴 5 秒' },
              { durationMs: 14000, label: '全部完成！反轉電話唔好再低頭望螢幕', voice: '好啦！深層頸肌穩定好，而家反轉電話安心瞓覺，明朝記住唔好即刻猛轉條頸起身' }
            ]
          },
          curriculum: [
            { phase: 'Week 1｜校準頸弧＋消除夜間急性張力', nights: ['N1–N3 DIY 毛巾頸弧承托測試 ＋ 每晚 Chin-Tuck 8 次', 'N4 校準日間電腦螢幕至平視線高度（減日間負荷）'] },
            { phase: 'Week 2｜鞏固深層穩定肌群', nights: ['N5–N9 檢視晨起轉頭角度與疼痛改善', 'N10–N14 鎖定長期適用枕高 (8–10cm)，銜接診所手法評估'] }
          ]
        },

        physio_shoulder: {
          id: 'physio_shoulder',
          shortLabel: '② 側睡肩痺型',
          name: '側睡肩峰受壓 ＋ 胸小肌牽拉手痺型',
          coreIntervention: '側睡加厚 11–14cm 枕 ＋ 胸前必抱厚抱枕 ＋ 背後微傾 15° ＋ 胸小肌門框伸展',
          whyNotBreathing: '側睡時頭枕唔夠高或者上方手臂「吊喺半空」向下墮，會成晚拉扯斜方肌同鎖骨下胸小肌壓迫臂叢神經，唔抱枕頭做幾多呼吸都會麻痺痛醒！',
          ergonomicRx: '【側睡抱枕人體工學處方】① 側睡時枕頭壓實高度必須填滿「耳側至肩峰寬度」（一般成年人約 11–14 cm，太扁會壓死下方肩關節）；② **胸前必抱一個厚實長抱枕**，將上方手臂同手肘完整墊平至胸骨高度，切忌上方手墮落床壓住肋骨；③ 背後攝一個枕頭微後傾 15° 瞓喺肩胛骨背面而非純側面尖點。',
          actionProtocol: '睡前 5 分鐘復康動作：① 門框／牆角雙前臂 90° 溫和前傾伸展胸小肌 30 秒 × 2 組（唔准出現手痺）；② 坐直「肩胛骨向後下方插袋」復位 8 次；③ 切忌將手臂墊喺枕頭底當枕頭瞓。',
          prepSvg: `<svg viewBox="0 0 320 132" width="100%" height="132"><rect x="6" y="6" width="308" height="120" rx="10" fill="none" stroke="currentColor" stroke-opacity="0.22"/><line x1="18" y1="94" x2="298" y2="94" stroke="currentColor" stroke-opacity="0.4" stroke-width="2"/><rect x="24" y="60" width="46" height="34" rx="6" fill="#68967E" fill-opacity="0.25" stroke="#68967E" stroke-width="1.6"/><circle cx="48" cy="44" r="14" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="86" y="48" width="52" height="32" rx="10" fill="#D47A49" fill-opacity="0.3" stroke="#D47A49" stroke-width="1.8"/><path d="M74 52 L114 48 L128 62" fill="none" stroke="#D47A49" stroke-width="2"/><text x="48" y="114" fill="#68967E" font-size="12" font-weight="bold" text-anchor="middle">枕填肩寬11-14cm</text><text x="208" y="42" fill="#D47A49" font-size="12" font-weight="bold">胸前必抱厚抱枕承托上方手臂</text><text x="208" y="62" fill="currentColor" font-size="12">避免上方肩膊前傾扯緊斜方肌</text><text x="208" y="82" fill="currentColor" font-size="12">背後墊薄枕微傾 15° 避開壓死肩峰</text></svg>`,
          audioSession: {
            title: '側睡肩帶減壓：肩胛後縮復位 ＋ 擺位核對引導',
            durationSec: 180,
            cueType: 'physio_rep',
            summary: '先坐床邊做 8 下肩胛後下沉打開胸前空間，再按提示擺好胸前抱枕入睡。',
            steps: [
              { durationMs: 15000, label: '門框或床邊胸前伸展：打開雙臂 30 秒', voice: '先喺床邊坐直，雙手手肘微曲向後打開好似「W」字咁，溫和拉開胸前胸小肌 15 秒（無麻痺為準）' },
              { durationMs: 8000, label: '第 1–4 下：肩胛骨「向後向下插落褲袋」', voice: '想像後面兩塊肩胛骨輕輕向中間夾埋再向下沉入褲袋，維持 3 秒再放軟，重複 4 下' },
              { durationMs: 8000, label: '第 5–8 下：保持膊頭遠離耳仔', voice: '再做多 4 下，記住係向後下方沉，唔好聳高膊頭' },
              { durationMs: 15000, label: '側睡擺位核對 1：填滿耳尖到肩頭嘅枕頭高度', voice: '好，依家向舒服嗰邊側睡，檢查頭頂係咪水平唔會向下耷或向上拗，唔夠高可喺枕底墊塊摺實嘅浴巾' },
              { durationMs: 18000, label: '側睡擺位核對 2：胸前抱實抱枕承托手臂 ＋ 微後傾', voice: '胸前攬住一個厚抱枕承托住上面隻手，背後斜攝多一個枕頭微微向後靠 15 度，成個肩膊壓力即刻卸走晒。安心瞓啦' }
            ]
          },
          curriculum: [
            { phase: 'Week 1｜解除夜間肩峰夾擠', nights: ['N1–N3 確立 11–14cm 側睡枕高 ＋ 胸前抱枕承托手臂', 'N4 檢查手腕有否壓喺枕頭下（戒除壓迫手神經習慣）'] },
            { phase: 'Week 2｜打開胸椎與胸小肌活動度', nights: ['N5–N10 每晚睡前胸前 W 字打開＋肩胛下沉', 'N11–N14 追蹤半夜痛醒次數歸零，接駁物理治療師肩頸檢查'] }
          ]
        },

        physio_lumbar: {
          id: 'physio_lumbar',
          shortLabel: '③ 腰背懸空痛型',
          name: '腰椎前凸懸空與髂腰肌緊縮轉身痛醒型',
          coreIntervention: '仰睡膝下墊枕 / 側睡雙膝夾實心枕 ＋ 骨盆後傾貼床 8 次 ＋ 側身起床三步曲 (Log-Roll)',
          whyNotBreathing: '日間久坐令連接腰椎同大腿嘅「髂腰肌」縮短，晚上伸直腳仰睡時髂腰肌會成晚將腰椎扯起懸空；側睡無夾枕則令上方大脾墜落扯扭盆骨。必須先墊枕！',
          ergonomicRx: '【醫管局／骨科腰背夾枕與起床處方】① **仰睡時**：雙膝關節正下方必墊一個薄枕（微曲膝約 15° 即刻卸除髂腰肌拉力，下腰即貼實床褥）；② **側睡時**：雙膝之間必夾一個實心厚枕維持盆骨與腰椎水平中立位；③ 若床褥使用超過 8 年出現中間凹陷，應評估更換中等承托力床褥；④ **嚴守 Log-Roll 起床三步曲**：先屈膝 ➔ 成個身同步轉去側臥 ➔ 雙腳擺落床邊同時雙手撐起身（切忌仰臥起坐式直挺起身）。',
          actionProtocol: '睡前 5 分鐘復康動作：① 熱敷下腰 10 分鐘；② 仰臥屈膝「骨盆後傾貼床 (Pelvic Tilt)」輕將下腰壓平貼向床褥維持 5 秒 × 8 次；③ 雙手環抱雙膝輕拉向胸口 20 秒 × 2 組（如感腿麻即停）。',
          prepSvg: `<svg viewBox="0 0 320 132" width="100%" height="132"><rect x="6" y="6" width="308" height="120" rx="10" fill="none" stroke="currentColor" stroke-opacity="0.22"/><line x1="18" y1="92" x2="298" y2="92" stroke="currentColor" stroke-opacity="0.4" stroke-width="2"/><circle cx="42" cy="70" r="12" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M54 78 L128 82 Q156 64 186 58 L244 82" fill="none" stroke="currentColor" stroke-width="2.2"/><ellipse cx="184" cy="78" rx="22" ry="12" fill="#D47A49" fill-opacity="0.35" stroke="#D47A49" stroke-width="1.8"/><text x="116" y="42" fill="#68967E" font-size="12" font-weight="bold">仰睡：雙膝下墊薄枕</text><text x="116" y="58" fill="currentColor" font-size="12">即鬆髂腰肌・下腰貼平床褥</text><text x="206" y="114" fill="#D47A49" font-size="12" font-weight="bold" text-anchor="middle">側睡：雙膝之間夾實心厚枕防盆骨旋轉</text></svg>`,
          audioSession: {
            title: '物理治療下腰減壓：骨盆後傾貼床 8 次 ＋ 雙膝墊枕擺位',
            durationSec: 210,
            cueType: 'physio_rep',
            summary: '零氣功套路！跟報數做 8 次床上「骨盆後傾貼床」卸除小關節擠壓，再架好膝下枕入睡。',
            steps: [
              { durationMs: 12000, label: '預備姿勢：仰臥雙腳踩喺床上屈起雙膝', voice: '平躺屈起兩隻腳掌踩住床面，先感受下腰背同床單之間係咪仲有條罅' },
              { durationMs: 7000, label: '第 1–2 次：收緊下腹輕輕將下腰「壓平貼向床褥」5 秒', voice: '唔使抬高屁股，溫和將肚臍微微向脊柱方向收，令條腰背那條罅壓平貼實張床 5 秒' },
              { durationMs: 7000, label: '徹底放軟骨盆歸位休息 7 秒', voice: '放軟休息 7 秒，感受腰大肌慢慢鬆落嚟' },
              { durationMs: 7000, label: '第 3–5 次：骨盆微後傾壓平下腰 5 秒', voice: '重複輕柔貼平下腰 5 秒，動作好微細就夠，千祈唔好引發痛楚' },
              { durationMs: 7000, label: '徹底放軟休息 7 秒', voice: '鬆開 7 秒，膊頭保持放鬆' },
              { durationMs: 14000, label: '雙膝微抱胸減壓 20 秒（如有坐骨神經痺痛跳過此步）', voice: '如果無腳痺，可以雙手環抱雙膝輕輕拉向胸口維持 14 秒，拉開腰椎小關節空間' },
              { durationMs: 18000, label: '最後擺位：仰睡膝下墊枕 ／ 側睡雙膝夾枕', voice: '放下雙腳，仰睡嘅話喺膝頭下面攝一個薄枕；轉側睡就喺兩膝之間夾一個實心枕，安心休息；明朝記住「側身雙手撐起」落床' }
            ]
          },
          curriculum: [
            { phase: 'Week 1｜即刻止住腰椎夜間懸空扭力', nights: ['N1–N3 晚晚執行「膝下墊枕／雙膝夾枕」＋ 骨盆貼床 8 次', 'N4 全面改用 Log-Roll 起床三步曲，減低朝早落床拉傷'] },
            { phase: 'Week 2｜評估床褥與強化日間保護', nights: ['N5–N9 檢視床褥軟硬度與腰大肌拉伸', 'N10–N14 追蹤朝早「梗住」感 VAS 評分下跌，接駁物理治療腰椎檢查'] }
          ]
        },

        physio_tmj: {
          id: 'physio_tmj',
          shortLabel: '④ 顳顎磨牙型',
          name: '顳顎關節 (TMJ) 緊鎖與夜間磨牙緊張型頭痛',
          coreIntervention: '舌頂上顎「N 字休息位」本體感覺訓練 ＋ 雙指鬆解咬肌/顳肌 60 秒 ＋ 禁手托腮側睡',
          whyNotBreathing: '夜晚咬實大牙產生的咬合力可達日間兩倍，牽連太陽穴顳肌及上頸椎頭痛。淨做呼吸但牙齒依然頂實係無效的，必須先用手法鬆解咀嚼肌並建立「上下牙分離 2mm」休息記憶。',
          ergonomicRx: '【TMJ 睡姿與下顎保護處方】① **睡前口訣「唇合・齒開・舌頂 N 位」**：發一個輕聲英語「N」音，你條舌尖會自然輕貼喺上門牙後面嘅上顎凹位，同時上下大牙自動分離 2–3 毫米（正確生理休息位）；② **嚴禁側睡用手掌托住面頰或下巴**（會單側擠壓顳顎關節盤）；③ 日間貼一張便利貼喺電腦芒提醒自己唔好咬實牙骹。',
          actionProtocol: '睡前 4 分鐘鬆解流程：① 雙手食指中指指腹打圈按揉面頰耳前最突起嘅「咬肌 (Masseter)」60 秒；② 按揉太陽穴上方「顳肌」60 秒；③ 舌尖全程頂實上顎進行「超小幅度無聲開合下巴」6 次重建關節軌跡。',
          prepSvg: `<svg viewBox="0 0 320 132" width="100%" height="132"><rect x="6" y="6" width="308" height="120" rx="10" fill="none" stroke="currentColor" stroke-opacity="0.22"/><circle cx="72" cy="64" r="34" fill="none" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.8"/><circle cx="88" cy="54" r="6" fill="#68967E"/><circle cx="86" cy="76" r="7" fill="#D47A49"/><text x="148" y="42" fill="#68967E" font-size="12" font-weight="bold">1. 太陽穴顳肌打圈鬆解 60 秒</text><text x="148" y="64" fill="#D47A49" font-size="12" font-weight="bold">2. 面頰咬肌（耳前酸軟點）60 秒</text><text x="148" y="88" fill="currentColor" font-size="12">3. 舌頂「N」字位：唇合・齒開 2mm</text><text x="148" y="108" fill="currentColor" font-size="12">🚫 禁側睡手掌墊住下巴面頰</text></svg>`,
          audioSession: {
            title: 'TMJ 物理鬆解：咬肌／顳肌指壓 ＋ N 字休息位訓練',
            durationSec: 180,
            cueType: 'physio_rep',
            summary: '非呼吸練！雙手唔使望鏡，靠指壓放鬆最硬嘅咀嚼肌群並設定下顎「不咬合」睡眠位置。',
            steps: [
              { durationMs: 12000, label: '尋找面頰「咬肌」：輕咬牙一下即放開，摸耳前凸起肌肉', voice: '用雙手食指同中指摸住耳珠前面少少面頰位置，輕輕咬實大牙一下再放開，凸起嗰嚿就係咬肌' },
              { durationMs: 32000, label: '雙指溫和打圈鬆解兩邊咬肌（持續 30 秒，微酸即可）', voice: '保持上下排大牙完全分開唔掂到，用指腹打小圈慢慢按鬆左右面頰咬肌' },
              { durationMs: 28000, label: '向上移至耳上方太陽穴區域「顳肌」打圈鬆解', voice: '手指向前上移到太陽穴同耳殼上方區域，打圈鬆解牽連緊張性頭痛嘅顳肌' },
              { durationMs: 20000, label: '設定「N 字休息位」：舌尖輕頂上門牙後方上顎', voice: '放低雙手，發一個輕聲「N」音，記住舌尖而家輕貼喺上門牙後面牙肉嘅位置；保持嘴唇合埋但上下大牙分開兩毫米' },
              { durationMs: 16000, label: '舌尖唔離開上顎，極小幅度開合下巴 5 次', voice: '舌尖保持頂住上顎唔郁，好溫柔咁將下巴開合 5 次，好似幫關節上潤滑油，之後反轉電話合眼休息' }
            ]
          },
          curriculum: [
            { phase: 'Week 1｜解除肌肉張力＋改掉託腮習慣', nights: ['N1–N3 晚晚鬆解咬肌顳肌各 60 秒 ＋ 貼芒提醒日間鬆牙', 'N4 戒除側睡手掌壓面頰姿勢'] },
            { phase: 'Week 2｜鞏固下顎分離休息記憶', nights: ['N5–N10 睡前「N 字位」條件反射建立', 'N11–N14 追蹤朝早腮骨緊痛與太陽穴頭痛次數下降'] }
          ]
        }
      }
    }
  };

  window.SleepShiftModalities = MODALITIES;
  window.SleepShiftMath = { calcClockMinusHours, formatHoursMin };
})();
