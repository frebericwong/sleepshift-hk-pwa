/* SleepShift HK v3 — 3 Distinct Clinical Modalities (Neuroscience CBT-I / TCM Meridian & Acupressure / Physio Biomechanics) */

(function () {
  const MODALITIES = {
    sleepshift: {
      id: 'sleepshift',
      shortName: '神經科學 CBT-I 專科',
      badge: '現代睡眠神經科學 × CBT-I 認知行為調節',
      methodologyTitle: '點解呢套系統喺夜晚 4 分鐘見效？（非普通白噪音）',
      methodologyDesc:
        '整合史丹福神經生物學 Cyclic Sighing（雙吸長呼生理嘆息）及歐洲臨床 CBT-I（失眠認知行為調節）原則，繞過過度活躍嘅前額葉思考區，直接經迷走神經將交感警戒切回副交感修復狀態。',
      pillars: [
        {
          title: '1. 生理嘆息快速煞車',
          desc: '3.5 秒吸氣 ＋ 1.5 秒短補吸撐開肺泡，配合 6 秒長呼氣，直接降低夜間心率與皮質醇警報。'
        },
        {
          title: '2. CBT-I 思緒泊車與認知洗牌',
          desc: '針對深夜腦停唔到嘅港人，用非邏輯微畫面跳接打斷工作反芻，防止「越逼自己瞓越精神」。'
        },
        {
          title: '3. 蓋機盲聽 ＋ 凌晨 3 點防反彈',
          desc: '開練即切換純黑零藍光保護幕，全程靠海浪高低提示音同粵語導引完成，播完 8 秒靜音熄機。'
        }
      ],
      workflowSteps: [
        { step: '01', title: '睡前 10 秒準備', desc: '先看今晚釋放重點並試聽舒適音量。' },
        { step: '02', title: '反轉蓋機盲聽 4 分鐘', desc: '一撳進入純黑熄屏保護，合埋眼聽聲呼吸。' },
        { step: '03', title: '朝早醒後 5 秒記錄', desc: '播完自然靜音唔吵醒你；第二朝先補打卡。' }
      ],
      curriculumPhases: [
        {
          phase: '第 1–4 晚｜神經煞車與急性減壓',
          goal: '截斷交感神經亢奮，建立 4 分鐘入睡條件反射',
          nights: [
            'N1 落閘：雙吸長呼生理嘆息基礎',
            'N2 鬆骹：卸除下巴牙骹與肩頸暗力',
            'N3 熄機：思緒泊車 ＋ 認知洗牌',
            'N4 降溫：視覺掃描與掌心溫熱暗示'
          ]
        },
        {
          phase: '第 5–9 晚｜重整認知與防夜醒',
          goal: '處理凌晨 2–4 點易醒焦慮，減少半夜睇鐘刺激',
          nights: [
            'N5 破除「唔夠瞓恐懼」心理慣性',
            'N6 腹部橫膈膜微節律同步',
            'N7 凌晨醒覺 4-7-8 無縫再入睡演練',
            'N8 感官抽離：遠離電話通知餘韻',
            'N9 深度 NSDR（非睡眠深度修復）練習'
          ]
        },
        {
          phase: '第 10–14 晚｜生理時鐘鞏固與自主睡眠',
          goal: '固化副交感神經主導節奏，轉化為長期穩定睡眠力',
          nights: [
            'N10 黃昏光線與咖啡因節律微調',
            'N11 無聲內化：減少依賴提示音呼吸',
            'N12 高壓加班後 3 分鐘極速落閘',
            'N13 全身沉降綜合導引',
            'N14 畢業鞏固與睡眠韌性檢視'
          ]
        }
      ],
      faqs: [
        {
          q: '夜晚好眼瞓，仲要唔要望住個手機螢幕做？',
          a: '完全唔使！呢套系統專為真實睡眠設計：你只需要喺開練前睇 10 秒試好音量，撳開始後畫面會喺 3 秒內變成 98% 純黑防誤觸保護幕。你可以反轉電話蓋喺枕頭邊，全程合埋眼靠柔和升降音頻同廣東話語音導引就得，播完會喺 8 秒內漸弱至靜音。'
        },
        {
          q: '同普通 YouTube 白噪音、Calm App 有咩分別？',
          a: '傳統冥想 App 全英文又長達 20–30 分鐘，往往越聽越清醒；我哋將時間壓縮至最符合生理學煞車反應嘅 4 分鐘，結合你嘅測評痛點作針對性導引，無廣告、唔彈窗。'
        }
      ],
      axes: [
        { key: 'sympathetic', label: '交感神經亢奮負荷' },
        { key: 'rumination', label: '前額葉思緒反芻度' },
        { key: 'circadian', label: '晝夜節律斷層度' }
      ],
      questions: [
        {
          id: 'pattern',
          kicker: '臨床問診 1 / 4・斷層型態',
          title: '最近最困擾你嘅睡眠斷層屬於邊一種？',
          whyAsk: '分辨「入睡潛伏期延長」定「睡眠維持困難」，決定今晚係先做呼吸降心率，定係認知洗牌切斷半夜思緒。',
          options: [
            {
              label: '攤落床個腦仲轉緊，超過 45 分鐘都入唔到睡',
              mirrorTag: '入睡超過 45 分鐘、個腦停唔到',
              scores: { sympathetic: 24, rumination: 32, circadian: 16 }
            },
            {
              label: '凌晨 2–4 點無故醒咗，心口翳住眼光光到天光',
              mirrorTag: '凌晨 2–4 點無故驚醒難再入睡',
              scores: { sympathetic: 34, rumination: 22, circadian: 20 }
            },
            {
              label: '明明瞓夠 7 個鐘，起身依然肩頸硬、頭重兼腦霧',
              mirrorTag: '淺睡多夢、起身肩頸繃硬兼腦霧',
              scores: { sympathetic: 26, rumination: 18, circadian: 26 }
            },
            {
              label: '輪班／經常 OT 夜收工，生理時鐘完全錯亂',
              mirrorTag: 'OT 輪班導致生理時鐘失調',
              scores: { sympathetic: 22, rumination: 18, circadian: 36 }
            }
          ]
        },
        {
          id: 'trigger',
          kicker: '臨床問診 2 / 4・神經觸發源',
          title: '臨瞓前通常係咩令你個交感神經落唔到閘？',
          whyAsk: '高藍光、皮質醇反芻與咖啡因半衰期對自主神經系統影響截然不同，會決定專屬鏡像方案重點。',
          options: [
            {
              label: '睡前忍唔住碌手機／睇 Threads 報復性熬夜',
              mirrorTag: '睡前藍光及多巴胺過度刺激',
              scores: { sympathetic: 14, rumination: 18, circadian: 24 }
            },
            {
              label: '一攤平就自動重播聽日啲公事同未覆嘅 Message',
              mirrorTag: '躺平後前額葉重播工作壓力',
              scores: { sympathetic: 18, rumination: 30, circadian: 10 }
            },
            {
              label: '日頭靠齋啡／濃茶頂住，夜晚神經仲處於亢奮狀態',
              mirrorTag: '腺苷受體被遮蔽、神經難落閘',
              scores: { sympathetic: 20, rumination: 12, circadian: 22 }
            },
            {
              label: '周圍一靜落嚟就覺察到心跳明顯或呼吸偏淺',
              mirrorTag: '靜止時出現心率偏高警覺訊號',
              scores: { sympathetic: 28, rumination: 18, circadian: 12 }
            }
          ]
        },
        {
          id: 'failed',
          kicker: '臨床問診 3 / 4・過往盲點',
          title: '之前有冇試過以下方法但覺得無用？',
          whyAsk: '避免重複你已經失效嘅被動助眠方式，直接切換為物理性副交感引導。',
          options: [
            {
              label: '食過褪黑激素／助眠保健品，越食越無感或第二朝頭重',
              mirrorText: '好多港人食褪黑激素無效，係因為你唔缺睡眠荷爾蒙，而係交感神經仲處於「緊急警戒」狀態。',
              scores: { sympathetic: 18, rumination: 10, circadian: 14 }
            },
            {
              label: '聽過歐美冥想 App／白噪音，結果英文聽唔明兼越聽越清醒',
              mirrorText: '大腦處於高頻焦慮時，被動聽 20 分鐘外語反而令前額葉更活躍；你需要係 4 分鐘主動式雙吸長呼生理煞車。',
              scores: { sympathetic: 12, rumination: 20, circadian: 10 }
            },
            {
              label: '逼自己合埋眼數綿羊，越睇鐘就越心急驚聽日無精神',
              mirrorText: '「逼自己快啲瞓」會即時觸發腎上腺素反彈；我哋今次用無時間壓力嘅蓋機盲聽法繞過大腦抗拒。',
              scores: { sympathetic: 20, rumination: 22, circadian: 12 }
            }
          ]
        }
      ],
      checks: [
        '攤平喺床時，有冇發現自己無意識縮起膊頭或咬緊牙關？',
        '明明極度眼瞓，但個胸口或胃部好似有嚿嘢頂住唔識完全鬆開？',
        '臨瞓前一望見電話鐘顯示已經凌晨 1 點幾，心跳就會即刻快咗少少？'
      ],
      diagnose(answers) {
        const q0 = this.questions[0].options[answers.q0 ?? 0];
        const q1 = this.questions[1].options[answers.q1 ?? 0];
        const q2 = this.questions[2].options[answers.q2 ?? 0];
        const checkSum = answers.checks.reduce((s, v) => s + v * 6, 0);

        const symp = Math.min(95, Math.max(48, q0.scores.sympathetic + q1.scores.sympathetic + q2.scores.sympathetic + Math.round(checkSum * 0.6)));
        const rum = Math.min(96, Math.max(45, q0.scores.rumination + q1.scores.rumination + q2.scores.rumination + Math.round(checkSum * 0.35)));
        const circ = Math.min(94, Math.max(42, q0.scores.circadian + q1.scores.circadian + q2.scores.circadian + Math.round(checkSum * 0.25)));
        const total = Math.round((symp * 0.42 + rum * 0.35 + circ * 0.23));

        let syndromeName = '交感神經延遲落閘型';
        if (answers.q0 === 1) syndromeName = '皮質醇夜醒警戒型（凌晨斷層）';
        else if (rum >= symp && rum >= 72) syndromeName = '前額葉高頻反芻型（腦轉唔停）';
        else if (circ >= 74) syndromeName = '晝夜節律錯位型（淺睡修復不足）';

        return {
          totalScore: total,
          badgeText: total >= 76 ? '偏高警戒・急需煞車' : '中度亢奮・神經易受干擾',
          syndromeName,
          mirrorTitle: `專為改善「${q0.mirrorTag}」及「${q1.mirrorTag}」設計嘅 14 晚閉眼神經降頻方案`,
          mirrorWhyFailed: q2.mirrorText,
          daytimeTip: '臨床建議：日間下午 2 時後停止攝取咖啡因，睡前 30 分鐘轉暗室內燈光配合 4 分鐘閉眼呼吸。',
          axisScores: [
            { label: this.axes[0].label, value: symp },
            { label: this.axes[1].label, value: rum },
            { label: this.axes[2].label, value: circ }
          ],
          valueAnchors: [
            { label: '私家臨床失眠 CBT-I 評估', cost: 'HK$1,500–$2,200 / 節', note: '需親身預約排期' },
            { label: '外國英文冥想訂閱 App', cost: 'HK$550+ / 年', note: '全英文・需盯著螢幕選曲' },
            { label: '本系統 14 晚廣東話閉眼方案', cost: '一次投入', note: '蓋機聽聲・播完自動靜音' }
          ]
        };
      },
      prepSteps: [
        '上下排大牙微微分開 2 毫米，舌尖輕放於口腔底部，放鬆牙骹。',
        '先撳下面「🔊 試聽 5 秒聲景」調較到枕頭邊剛好聽清嘅柔和音量。',
        '撳開始後有 3 秒時間將電話反轉蓋低（或留喺純黑保護幕），合埋眼聽聲呼吸。'
      ],
      prepSvg: `
        <svg viewBox="0 0 320 130" width="100%" height="130" role="img" aria-label="睡前反轉電話閉眼放鬆示意圖">
          <rect x="8" y="8" width="304" height="114" rx="12" fill="none" stroke="currentColor" stroke-opacity="0.22"/>
          <rect x="34" y="46" width="84" height="44" rx="10" fill="none" stroke="#D47A49" stroke-width="2"/>
          <line x1="48" y1="68" x2="104" y2="68" stroke="#D47A49" stroke-width="1.5" stroke-dasharray="3 3"/>
          <text x="76" y="108" fill="currentColor" font-size="12" text-anchor="middle">1. 電話反轉蓋低</text>
          <path d="M168 62 C180 44, 210 44, 222 62" fill="none" stroke="#68967E" stroke-width="2"/>
          <path d="M174 72 C186 80, 204 80, 216 72" fill="none" stroke="#68967E" stroke-width="2"/>
          <circle cx="195" cy="64" r="24" fill="none" stroke="currentColor" stroke-opacity="0.3"/>
          <text x="195" y="108" fill="currentColor" font-size="12" text-anchor="middle">2. 合眼鬆開牙骹</text>
          <path d="M254 56 Q272 44 272 68 Q272 92 254 80" fill="none" stroke="#D47A49" stroke-width="2"/>
          <path d="M266 48 Q288 32 288 68 Q288 104 266 88" fill="none" stroke="#D47A49" stroke-width="1.5" opacity="0.65"/>
          <text x="270" y="108" fill="currentColor" font-size="12" text-anchor="middle">3. 聽聲引導</text>
        </svg>
      `,
      sessions: [
        {
          id: 'day1',
          shortLabel: 'N1 落閘嘆息',
          title: '第 1 晚｜落閘：雙吸長呼生理嘆息基礎',
          audioSrc: './audio/day-01.mp3',
          durationSec: 240,
          summary: '專為神經系統未落閘設計：雙吸氣撐開肺泡、慢長呼 6 秒壓低心率，全程閉眼聽提示音。',
          phases: [
            { type: 'inhale', durationMs: 3500, label: '鼻深吸七分', voice: '用鼻慢慢深吸氣，吸到七分滿' },
            { type: 'topup', durationMs: 1500, label: '短促補吸一口', voice: '再用鼻短促補吸一啖氣' },
            { type: 'exhale', durationMs: 6000, label: '慢長呼放低膊頭', voice: '用口似吹熄蠟燭咁慢慢長呼氣，兩邊膊頭跌落床褥' }
          ]
        },
        {
          id: 'day2',
          shortLabel: 'N2 鬆骹卸甲',
          title: '第 2 晚｜鬆骹：卸除下巴牙骹與肩頸暗力',
          audioSrc: './audio/day-02.mp3',
          durationSec: 240,
          summary: '解除日間累積於牙骹、舌頭與肩頸嘅隱形肌肉盔甲，喚醒深沉睡意。',
          phases: [
            { type: 'inhale', durationMs: 3500, label: '吸氣微覺察肩頸', voice: '鼻吸氣，覺察兩邊膊頭同大牙' },
            { type: 'topup', durationMs: 1500, label: '補吸微縮蓄力', voice: '輕輕補吸一口' },
            { type: 'exhale', durationMs: 6500, label: '牙骹鬆開長呼沉降', voice: '長呼氣，上下排牙齒微開兩毫米，成塊背脊沉入床褥' }
          ]
        },
        {
          id: 'day3',
          shortLabel: 'N3 熄機洗牌',
          title: '第 3 晚｜熄機：截斷重播公事與認知洗牌',
          audioSrc: './audio/day-03.mp3',
          durationSec: 240,
          summary: '將聽日待辦事項泊入抽屜，跟住隨機生活靜態畫面切斷大腦邏輯鏈。',
          phases: [
            { type: 'inhale', durationMs: 3500, label: '鼻吸將雜念泊車', voice: '深吸一口氣，將聽日啲公事鎖入抽屜' },
            { type: 'topup', durationMs: 1500, label: '短補吸清空', voice: '短補吸一口' },
            { type: 'exhale', durationMs: 6500, label: '長呼轉換日常畫面', voice: '長呼氣，想像茶餐廳凍檸茶杯外面嘅水珠，慢慢放軟' }
          ]
        },
        {
          id: 'sos',
          shortLabel: '🚨 3AM 急救',
          title: '凌晨 3 點夜醒急救：不睇鐘 4-7-8 煞車',
          audioSrc: './audio/sos-3am.mp3',
          durationSec: 180,
          summary: '千祈唔好望電話幾點！跟住柔和海浪聲做 5 組 4-7-8，令心跳自然降速再入睡。',
          phases: [
            { type: 'inhale', durationMs: 4000, label: '鼻輕吸 4 秒', voice: '唔好睇鐘，用鼻輕吸 4 秒' },
            { type: 'hold', durationMs: 7000, label: '輕靜停頓 7 秒', voice: '輕輕停頓 7 秒，容許心跳慢半拍' },
            { type: 'exhale', durationMs: 8000, label: '無聲慢吐 8 秒', voice: '無聲慢慢吐氣 8 秒，交俾張床承托你' }
          ]
        }
      ]
    },

    /* =======================================================================
       MODALITY 2: HONG KONG TCM SPECIALIST (中醫專科：子午流注 × 經絡穴位 × 引火歸元)
       ======================================================================= */
    tcm: {
      id: 'tcm',
      shortName: '中醫經絡穴位專科',
      badge: '香港註冊中醫養生 × 子午流注辨證 × 經絡引火歸元',
      methodologyTitle: '中醫點睇失眠？點解唔可以照抄西式急促呼吸？',
      methodologyDesc:
        '中醫講求「陽入於陰則寐」——夜瞓難眠或丑時易醒，多因「心神浮越、肝氣鬱結或上熱下寒（虛火浮於頭面、下元寒涼）」。本系統絕非西式雙吸氣，而係先於睡前 10 秒找準「神門・內關・安眠穴」，再蓋機閉眼進行「引火歸元」丹田細吸緩呼導引。',
      pillars: [
        {
          title: '1. 子午流注時辰辨證',
          desc: '按你最常難入睡或驚醒嘅時辰（亥子時膽經／丑時肝經／寅時肺經），評估心肝脾腎氣血歸藏卡點。'
        },
        {
          title: '2. 睡前穴位點按安神',
          desc: '開練前 10 秒依圖摸準手腕「神門穴」、前臂「內關穴」及耳後「安眠穴」，合眼時配節奏輕揉。'
        },
        {
          title: '3. 丹田吐納「引火歸元」',
          desc: '改用中醫養生「細長入丹田 ➔ 輕揉穴位 ➔ 撮口引氣下行至腳底湧泉穴」，降頭面浮熱、溫煦下肢。'
        }
      ],
      workflowSteps: [
        { step: '01', title: '10 秒摸準今晚穴位', desc: '對照手腕「神門」或耳後「安眠穴」圖解擺好拇指。' },
        { step: '02', title: '蓋機閉眼按揉引火', desc: '反轉電話聽木魚輕叩聲節奏，吸降丹田、呼氣引至腳底。' },
        { step: '03', title: '朝早補錄睡眠與口乾', desc: '系統漸弱靜音唔整醒你；朝早記錄醒後神清度及回診抵扣。' }
      ],
      curriculumPhases: [
        {
          phase: '第 1–4 晚｜安神定志・通絡開穴',
          goal: '學識摸準神門、內關、安眠三穴，引散日間心神躁熱',
          nights: [
            'N1 安神：神門穴輕揉 ＋ 細吸沉丹田',
            'N2 寬胸：內關穴推按解心口翳悶',
            'N3 寧腦：耳後安眠穴溫揉散頭脹',
            'N4 下行：意念引虛火降入足底湧泉穴'
          ]
        },
        {
          phase: '第 5–9 晚｜疏肝解鬱・和胃安眠',
          goal: '針對「丑時 1–3 點易醒」及「胃不和則臥不安」調整氣機',
          nights: [
            'N5 丑時護肝：兩脅放鬆長呼「噓」字氣',
            'N6 和胃降濁：掌心順時針輕摩中脘穴',
            'N7 丑寅時夜醒急救：神門歸元法演練',
            'N8 心腎相交：掌心勞宮搓熱暖足心概念',
            'N9 陰陽調和：少思寡慾靜坐臥導引'
          ]
        },
        {
          phase: '第 10–14 晚｜交通心腎・固本培元',
          goal: '穩定子時前入睡節律，並配合線下中醫辨證固本',
          nights: [
            'N10 戒除「上熱下寒」睡前足暖護法',
            'N11 閉目內觀：無聲勻細呼吸養心陰',
            'N12 應酬夜歸脾胃負擔輕導引',
            'N13 三穴聯動綜合引火歸元',
            'N14 14 晚體質變化總結 ＋ 診所把脈券解鎖'
          ]
        }
      ],
      faqs: [
        {
          q: '中醫講究個人體質，呢套系統點樣做到唔係千篇一律？',
          a: '第一關「子午流注及中醫問診」會區分你屬於肝鬱化火（凌晨 1–3 點醒）、心脾兩虛定係上熱下寒。結果頁除咗生成對應養生分型外，亦會顯示對應經絡穴位圖與日間食療建議，並於 14 晚後無縫接駁診所註冊中醫師把脈辨證（可全額抵扣診金）。'
        },
        {
          q: '合埋眼做點知幾時按穴、幾時呼氣？',
          a: '唔使望螢幕！開練前睇 10 秒穴位位置圖把手指放好，反轉蓋低電話後，耳邊會傳來溫潤嘅「雙叩木魚提示音 ＋ 溫柔廣東話提示」，播完自動 8 秒淡出靜音，唔會響鬧鐘吵醒你。'
        }
      ],
      axes: [
        { key: 'heartFire', label: '心神浮越指數' },
        { key: 'liverQi', label: '肝氣鬱結指數' },
        { key: 'yinYang', label: '上熱下寒氣機失衡度' }
      ],
      questions: [
        {
          id: 'meridian_hour',
          kicker: '中醫四診 1 / 4・子午流注時辰',
          title: '按子午流注時辰，你最常出現難入睡或驚醒係邊個時段？',
          whyAsk: '中醫認為十二經脈氣血按時辰流注不同臟腑，醒覺時段直接反映氣血受阻之經絡。',
          options: [
            {
              label: '亥時至子時（22:00–01:00｜三焦及膽經）輾轉難入睡',
              mirrorTag: '亥子時陽氣未潛藏、輾轉難眠',
              scores: { heartFire: 32, liverQi: 22, yinYang: 18 }
            },
            {
              label: '丑時（01:00–03:00｜肝經當令）無故驚醒、多夢紛紜',
              mirrorTag: '丑時肝經氣血未歸、易醒多夢',
              scores: { heartFire: 24, liverQi: 36, yinYang: 18 }
            },
            {
              label: '寅時（03:00–05:00｜肺經當令）早醒眼光光兼覺得氣短',
              mirrorTag: '寅時早醒、宗氣肅降不足',
              scores: { heartFire: 22, liverQi: 20, yinYang: 32 }
            },
            {
              label: '成晚瞓極都似醒非醒，夢多到似打咗成晚工咁攰',
              mirrorTag: '心脾耗傷、徹夜多夢淺眠',
              scores: { heartFire: 28, liverQi: 24, yinYang: 26 }
            }
          ]
        },
        {
          id: 'constitution',
          kicker: '中醫四診 2 / 4・寒熱與臟腑象',
          title: '你平日夜晚或者睡前最接近邊種身體表現？',
          whyAsk: '區分「實火鬱熱」、「脾胃失和」定係「心腎不交（上熱下寒）」，避免錯誤養生方向。',
          options: [
            {
              label: '心煩急躁、口乾苦、易生痱滋（偏向心肝火旺）',
              mirrorTag: '心煩口乾、虛火浮於上焦',
              scores: { heartFire: 30, liverQi: 24, yinYang: 14 }
            },
            {
              label: '胸口翳悶成日想嘆大氣、兩側肩肋緊（偏向肝氣鬱結）',
              mirrorTag: '胸脅脹悶、氣機鬱滯不舒',
              scores: { heartFire: 18, liverQi: 34, yinYang: 14 }
            },
            {
              label: '思慮多、食少許宵夜就胃脹滯（俗稱「胃不和則臥不安」）',
              mirrorTag: '脾胃運化滯緩、胃氣上逆擾神',
              scores: { heartFire: 22, liverQi: 20, yinYang: 24 }
            },
            {
              label: '個頭或面熱、但對腳凍冰冰兼夜晚易出微汗（上熱下寒）',
              mirrorTag: '上熱下寒、心腎未能相交',
              scores: { heartFire: 24, liverQi: 14, yinYang: 34 }
            }
          ]
        },
        {
          id: 'depletion',
          kicker: '中醫四診 3 / 4・過往調理盲點',
          title: '之前用過以下邊種助眠方法但依然瞓得唔安穩？',
          whyAsk: '不少港人胡亂飲涼茶或食安眠保健品，反而進一步傷及脾陽或令虛火更浮。',
          options: [
            {
              label: '飲過坊間涼茶或廿四味想「下火」，結果越飲越寒兼半夜頻尿',
              mirrorText: '多數都市人屬於「上熱下寒」之虛火，並非實熱；苦寒涼茶反而傷脾陽，應改用穴位按揉與引火歸元吐納。',
              scores: { heartFire: 14, liverQi: 10, yinYang: 22 }
            },
            {
              label: '食褪黑激素或西式保健丸，初頭有效但過兩星期又彈返轉頭',
              mirrorText: '外源保健品只係短暫壓制訊號，無解開日間積壓嘅肝氣鬱結；每晚睡前開通神門與內關穴先係治本節奏。',
              scores: { heartFire: 16, liverQi: 18, yinYang: 12 }
            },
            {
              label: '聽純音樂或數呼吸，反而覺得心口越靜越翳悶頂住',
              mirrorText: '氣鬱型人士靜臥唔郁反而覺察到胸膈氣滯，所以我們必須先用拇指輕揉「內關穴」寬胸理氣再行引導。',
              scores: { heartFire: 14, liverQi: 22, yinYang: 10 }
            }
          ]
        }
      ],
      checks: [
        '睡前攤喺床時，手心或腳底有冇明顯覺得偏熱（五心煩熱）或者腳趾冰涼？',
        '夜晚靜落嚟時，有冇覺得條頸兩側、胸口正中好似有啖氣頂住上唔落？',
        '朝早起身後口苦、口乾，或者舌邊望落有輕微齒痕／紅點？'
      ],
      diagnose(answers) {
        const q0 = this.questions[0].options[answers.q0 ?? 0];
        const q1 = this.questions[1].options[answers.q1 ?? 0];
        const q2 = this.questions[2].options[answers.q2 ?? 0];
        const checkSum = answers.checks.reduce((s, v) => s + v * 6, 0);

        const heart = Math.min(95, Math.max(46, q0.scores.heartFire + q1.scores.heartFire + q2.scores.heartFire + Math.round(checkSum * 0.55)));
        const liver = Math.min(96, Math.max(46, q0.scores.liverQi + q1.scores.liverQi + q2.scores.liverQi + Math.round(checkSum * 0.4)));
        const yinyang = Math.min(94, Math.max(44, q0.scores.yinYang + q1.scores.yinYang + q2.scores.yinYang + Math.round(checkSum * 0.5)));
        const total = Math.round(heart * 0.36 + liver * 0.34 + yinyang * 0.30);

        let syndromeName = '肝鬱氣滯・虛火上擾型';
        if (answers.q1 === 3 || yinyang >= Math.max(heart, liver)) {
          syndromeName = '心腎不交・上熱下寒型（陽未入陰）';
        } else if (answers.q1 === 2) {
          syndromeName = '心脾兩虛・胃氣不和型';
        } else if (answers.q0 === 1) {
          syndromeName = '丑時肝火擾神型（氣血未歸肝經）';
        }

        return {
          totalScore: total,
          badgeText: total >= 76 ? '氣機浮越・急需引火歸元' : '輕中度鬱滯・宜安神理氣',
          syndromeName,
          mirrorTitle: `專為調和「${q0.mirrorTag}」兼「${q1.mirrorTag}」嘅 14 晚中醫穴位引火歸元方案`,
          mirrorWhyFailed: q2.mirrorText,
          daytimeTip: '日常養生提示：睡前可用溫水泡腳 10 分鐘（引熱下行），日間可飲無咖啡因炒酸棗仁／合歡花微溫茶飲（非處方藥材，如有長期病患請先諮詢註冊中醫師）。',
          axisScores: [
            { label: this.axes[0].label, value: heart },
            { label: this.axes[1].label, value: liver },
            { label: this.axes[2].label, value: yinyang }
          ],
          valueAnchors: [
            { label: '私家中醫診所把脈調理＋中藥', cost: 'HK$550–$980 / 次', note: '需每週抽時間親身覆診' },
            { label: '亂買安神補品／涼茶', cost: 'HK$300+ / 月', note: '未辨寒熱易傷脾胃' },
            { label: '14 晚穴位＋引火歸元伴跑', cost: '一次投入', note: '含完成後全額抵扣初診把脈券' }
          ]
        };
      },
      prepSteps: [
        '花 10 秒摸準「神門穴」（腕橫紋小指側凹陷處）或「安眠穴」（耳垂後骨下凹陷）。',
        '反轉蓋低電話，拇指輕輕放喺穴位上面唔使太大力，先試聽 5 秒聲景調好音量。',
        '合埋眼跟住木魚輕叩聲：細吸沉丹田 ➔ 輕揉穴位 ➔ 撮口長呼氣引熱下行到腳底湧泉穴。'
      ],
      prepSvg: `
        <svg viewBox="0 0 320 135" width="100%" height="135" role="img" aria-label="中醫神門穴、內關穴及耳後安眠穴位置示意圖">
          <rect x="8" y="8" width="304" height="119" rx="12" fill="none" stroke="currentColor" stroke-opacity="0.22"/>
          <!-- Forearm / Wrist Diagram -->
          <path d="M26 52 L116 48 L142 36 L148 76 L116 80 L26 84" fill="none" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.8"/>
          <line x1="115" y1="48" x2="115" y2="80" stroke="currentColor" stroke-opacity="0.35" stroke-dasharray="2 2"/>
          <circle cx="115" cy="73" r="5" fill="#D47A49"/>
          <text x="115" y="102" fill="#D47A49" font-size="12" font-weight="bold" text-anchor="middle">神門穴(腕小指側)</text>
          <circle cx="72" cy="66" r="5" fill="#68967E"/>
          <text x="58" y="34" fill="#68967E" font-size="12" font-weight="bold" text-anchor="middle">內關穴(三指位)</text>
          <!-- Ear / Anmian Acupoint -->
          <path d="M238 30 C258 30, 266 54, 250 72 C240 82, 232 76, 232 64 C232 54, 244 48, 244 58" fill="none" stroke="currentColor" stroke-opacity="0.55" stroke-width="2"/>
          <circle cx="268" cy="76" r="5.5" fill="#D47A49"/>
          <text x="252" y="102" fill="#D47A49" font-size="12" font-weight="bold" text-anchor="middle">安眠穴(耳後骨凹陷)</text>
        </svg>
      `,
      sessions: [
        {
          id: 'day1',
          shortLabel: 'N1 神門引火',
          title: '第 1 晚｜安神定志：神門穴按揉 ＋ 丹田引火歸元',
          audioSrc: './audio/tcm-day-01.mp3',
          durationSec: 240,
          summary: '唔係西式雙吸氣！用拇指輕揉手腕「神門穴」，配合細吸落丹田、長呼引虛火入腳底。',
          phases: [
            { type: 'inhale', durationMs: 4000, label: '鼻細吸沉入丹田', voice: '鼻細長吸氣，意念送落肚臍下三吋丹田' },
            { type: 'acupoint', durationMs: 2500, label: '輕揉神門穴停頓', voice: '聽見木魚聲，拇指輕揉手腕神門穴兩圈' },
            { type: 'exhale', durationMs: 7500, label: '撮口緩呼引火入湧泉', voice: '微微撮口慢吐氣，想像頭面燥熱沿雙腿沉落腳底湧泉穴' }
          ]
        },
        {
          id: 'day2',
          shortLabel: 'N2 內關寬胸',
          title: '第 2 晚｜疏肝理氣：內關穴寬胸解鬱導引',
          audioSrc: './audio/tcm-day-02.mp3',
          durationSec: 240,
          summary: '針對胸口翳悶、愛嘆大氣：輕揉手腕內側三指位「內關穴」，呼氣鬆開橫膈鬱滯。',
          phases: [
            { type: 'inhale', durationMs: 4000, label: '鼻溫吸舒展兩脅', voice: '鼻輕吸，感覺兩側肋骨微微鬆開' },
            { type: 'acupoint', durationMs: 2500, label: '輕按內關穴開胸', voice: '拇指輕按前臂內關穴，解開胸口頂住感' },
            { type: 'exhale', durationMs: 7500, label: '緩呼「噓」氣散鬱', voice: '無聲長呼一口濁氣，將日間鬱氣由胃脘放落雙腳' }
          ]
        },
        {
          id: 'day3',
          shortLabel: 'N3 安眠歸元',
          title: '第 3 晚｜交通心腎：耳後安眠穴 ＋ 溫足引睡',
          audioSrc: './audio/tcm-day-03.mp3',
          durationSec: 240,
          summary: '專門調理「上熱下寒」：平躺輕按耳垂後方「安眠穴」，將上焦浮熱收歸腎水。',
          phases: [
            { type: 'inhale', durationMs: 4000, label: '細吸養陰歸中', voice: '合眼細吸，唔好用力聳肩' },
            { type: 'acupoint', durationMs: 2500, label: '雙指溫揉耳後安眠穴', voice: '食指中指輕揉耳後安眠穴，散開後腦緊脹' },
            { type: 'exhale', durationMs: 7500, label: '引陽入陰暖足心', voice: '慢慢吐氣，想像暖流一路降到溫暖嘅腳心，安心潛睡' }
          ]
        },
        {
          id: 'sos',
          shortLabel: '🚨 丑寅夜醒',
          title: '丑寅時夜醒急救：神門歸元 ＋ 不睇鐘息火',
          audioSrc: './audio/tcm-sos.mp3',
          durationSec: 180,
          summary: '專治凌晨 1–3 點肝經／3–5 點肺經醒覺：反轉電話搵到神門穴，慢呼吸引氣歸原。',
          phases: [
            { type: 'inhale', durationMs: 4000, label: '靜心細吸 4 秒', voice: '反轉電話唔睇幾點，鼻靜細吸氣' },
            { type: 'acupoint', durationMs: 3000, label: '按住神門穴定神 3 秒', voice: '指腹輕按住腕側神門穴，定住心神' },
            { type: 'exhale', durationMs: 8000, label: '緩長吐氣 8 秒降氣機', voice: '緩慢吐氣 8 秒，由心口一直沉到腳底，唔使急自然會再瞓著' }
          ]
        }
      ]
    },

    /* =======================================================================
       MODALITY 3: HONG KONG PHYSIOTHERAPY (物理治療：頸源性鬆解 × 360°橫膈膜)
       ======================================================================= */
    physio: {
      id: 'physio',
      shortName: '物理治療痛症睡眠專科',
      badge: '香港註冊物理治療力學 × 枕下肌減壓 × 360° 下肋呼吸',
      methodologyTitle: '點解肩頸酸痛用普通冥想越攤越醒？',
      methodologyDesc:
        '長期對電腦及低頭睇手機引致「上交叉綜合症」同枕下肌長期痙攣。晚上攤平後如果用胸口急吸氣，會繼續動用頸部斜角肌代償！我們改用物理治療 PIR（微等長收縮後鬆弛）配 360° 下肋橫膈膜擴張，零劇烈拉筋直接喺床上鬆開脊椎神經張力。',
      pillars: [
        {
          title: '1. 枕下肌群微壓減張 (PIR)',
          desc: '後腦輕輕壓向枕頭僅 15% 微力 2.5 秒再徹底放軟，神經反射令深層緊繃頸肌即刻卸力。'
        },
        {
          title: '2. 360° 下肋橫膈膜力學',
          desc: '改用雙手感受下肋兩側橫向打開（唔再聳高心口吸氣），關掉斜角肌同上斜方肌過度代償。'
        },
        {
          title: '3. 睡姿承托與無痛保護',
          desc: '附設仰睡／側睡枕頭高度校準建議，並全程蓋機聽聲引導，免除望電話頸椎前傾傷害。'
        }
      ],
      workflowSteps: [
        { step: '01', title: '10 秒校準頸枕擺位', desc: '按圖微調枕頭承托頸窩，雙手輕放肋骨兩側。' },
        { step: '02', title: '反轉電話聽聲鬆筋', desc: '合埋眼唔好低頭望機！跟木魚聲微壓再徹底放軟。' },
        { step: '03', title: '朝早記錄晨僵改善度', desc: '播完靜音唔打擾睡眠；起身補打卡並解鎖線下評估券。' }
      ],
      curriculumPhases: [
        {
          phase: '第 1–4 晚｜解除頸枕及肩膊代償',
          goal: '放軟枕下肌群與上斜方肌，消除攤平頸懸空酸痛',
          nights: [
            'N1 枕下肌微壓減張 (PIR) ＋ 下肋覺察',
            'N2 上斜方肌卸力：遠離「聳起膊頭瞓」',
            'N3 顳顎關節 (TMJ) 鬆弛：戒除夜間咬牙',
            'N4 360° 肋骨傘狀橫向呼吸定型'
          ]
        },
        {
          phase: '第 5–9 晚｜胸椎延展與腰骨減壓',
          goal: '舒緩側睡壓痺手臂及久坐引起的腰肌夜晚扯緊',
          nights: [
            'N5 側睡肩關節空間保護與夾枕姿勢',
            'N6 胸小肌放鬆：解除圓肩壓迫臂叢感',
            'N7 半夜痛醒：床上零負重脊椎復位呼吸',
            'N8 髂腰肌減壓：膝下墊枕骨盆中立位',
            'N9 迷走神經與深層核心肌群協調'
          ]
        },
        {
          phase: '第 10–14 晚｜睡姿固化與無痛晨起',
          goal: '減低朝早落枕與肩頸晨僵，順利接駁 1 對 1 物理評估',
          nights: [
            'N10 枕頭高度自我檢定與微調',
            'N11 全身筋膜張力順序掃描',
            'N12 運動／加班後肌肉疲勞快速修復',
            'N13 零代償自然呼吸深睡演練',
            'N14 14 晚痛症改善追蹤 ＋ 評估券解鎖'
          ]
        }
      ],
      faqs: [
        {
          q: '係咪要落床鋪瑜伽墊拉筋先有效？我夜晚已經好攰。',
          a: '完全唔使落床！全部 14 晚動作專為「已經換好睡衣、攤咗喺張床想即刻瞓」設計。所有動作幅度少於 5%，靠呼吸力學同微等長鬆弛（PIR）就鬆到深層頸肩筋膜。'
        },
        {
          q: '合埋眼做點知個姿勢有冇做錯？',
          a: '睡前花 10 秒睇上面張擺位圖將枕頭塞貼頸窩，之後反轉電話合埋眼聽廣東話提示同提示音即可，唔會再低頭睇螢幕加重頸椎壓力！'
        }
      ],
      axes: [
        { key: 'cervical', label: '枕下肌群及頸肩張力' },
        { key: 'thoracic', label: '胸式淺呼吸代償度' },
        { key: 'guarding', label: '夜間神經肌肉警戒度' }
      ],
      questions: [
        {
          id: 'posture_pain',
          kicker: '力學評估 1 / 4・睡姿與痛症干擾',
          title: '攤落張床之後，身體邊個力學位置最容易干擾你入睡？',
          whyAsk: '分辨枕頭承托不足引致嘅頸源張力、圓肩壓迫定係骨盆前傾引起嘅腰背牽拉。',
          options: [
            {
              label: '仰睡時條頸似懸空咁酸痛，條頸背硬到擺唔正',
              mirrorTag: '仰睡頸弧懸空、枕下肌持續繃緊',
              scores: { cervical: 36, thoracic: 20, guarding: 20 }
            },
            {
              label: '側睡壓住邊邊膊頭就痺或痛醒，成晚要不停轉身',
              mirrorTag: '側睡肩帶受壓、胸小肌張力過高',
              scores: { cervical: 28, thoracic: 28, guarding: 22 }
            },
            {
              label: '起身成日「瞓捩頸」、後尾枕扯痛兼成個背脊僵硬',
              mirrorTag: '夜間筋膜無意識發力、引起晨僵頭痛',
              scores: { cervical: 32, thoracic: 22, guarding: 28 }
            },
            {
              label: '腰背下段好似貼唔落張床，攤平時腰部抽緊',
              mirrorTag: '骨盆與腰肌夜間代償性緊繃',
              scores: { cervical: 18, thoracic: 26, guarding: 32 }
            }
          ]
        },
        {
          id: 'daytime_comp',
          kicker: '力學評估 2 / 4・日間姿勢代償',
          title: '你平日返工最多出現邊種姿勢代償？',
          whyAsk: '日間持續低頭或聳肩會形成「上交叉代償模式」，令夜間吸氣時不自覺扯動頸肌。',
          options: [
            {
              label: '長對雙螢幕做嘢，頭向前傾（烏龜頸）加圓肩',
              mirrorTag: '烏龜頸前傾與斜方肌長期負荷',
              scores: { cervical: 32, thoracic: 26, guarding: 16 }
            },
            {
              label: '通勤同夜晚長期低頭睇手機，頸後同肩胛中間又冤又痛',
              mirrorTag: '低頭頸椎負荷累積導致肩胛緊鎖',
              scores: { cervical: 30, thoracic: 20, guarding: 18 }
            },
            {
              label: '久坐開會少郁動，一呼氣覺得肋骨硬晒張唔開',
              mirrorTag: '肋間肌僵硬限制橫膈膜下降幅度',
              scores: { cervical: 16, thoracic: 34, guarding: 18 }
            },
            {
              label: '壓力大時唔覺意縮高膊頭兼夜晚磨牙／咬實牙骹',
              mirrorTag: '壓力觸發顳顎關節及上斜方肌鎖死',
              scores: { cervical: 24, thoracic: 18, guarding: 32 }
            }
          ]
        },
        {
          id: 'blindspot',
          kicker: '力學評估 3 / 4・復康盲點',
          title: '之前試過點樣放鬆肩頸但瞓覺依然無改善？',
          whyAsk: '睡前大力拉筋或亂換硬枕頭往往刺激牽張反射，令神經反而更警覺。',
          options: [
            {
              label: '換過幾隻貴價記憶枕／乳膠枕，初頭幾晚好啲跟住又頸痛',
              mirrorText: '單換枕頭但日間呼吸依然靠頸部斜角肌代償，整晚吸氣幾千次依然會扯緊條頸；必須重建下肋橫膈膜呼吸。',
              scores: { cervical: 18, thoracic: 18, guarding: 14 }
            },
            {
              label: '睡前用力拉筋或用筋膜槍狂打膊頭，打完反而精神咗瞓唔著',
              mirrorText: '高強度拉筋與筋膜槍震動會喚醒交感神經警戒；睡前只適合用 15% 微力等長放鬆 (PIR) 令肌肉自己鬆開。',
              scores: { cervical: 16, thoracic: 12, guarding: 22 }
            },
            {
              label: '靠熱敷貼或止痛貼頂住，第二朝撕落嚟條頸依然硬',
              mirrorText: '止痛貼只係暫時遮蔽表面感覺，深層枕下肌痙攣未解除；今次我們用物理呼吸＋神經減壓直擊根源。',
              scores: { cervical: 18, thoracic: 16, guarding: 16 }
            }
          ]
        }
      ],
      checks: [
        '依家試下深深吸一口氣：你個鎖骨同心口有冇明顯向上頂起（胸式呼吸）？',
        '雙手手指輕壓後尾枕髮際線對下兩側，係咪覺得有粒實實地、按落痠軟嘅點？',
        '仰臥時覺得枕頭太高令下巴頂向胸口，定太低令下巴向上揚？'
      ],
      diagnose(answers) {
        const q0 = this.questions[0].options[answers.q0 ?? 0];
        const q1 = this.questions[1].options[answers.q1 ?? 0];
        const q2 = this.questions[2].options[answers.q2 ?? 0];
        const checkSum = answers.checks.reduce((s, v) => s + v * 6, 0);

        const cerv = Math.min(96, Math.max(48, q0.scores.cervical + q1.scores.cervical + q2.scores.cervical + Math.round(checkSum * 0.55)));
        const thor = Math.min(95, Math.max(46, q0.scores.thoracic + q1.scores.thoracic + q2.scores.thoracic + Math.round(checkSum * 0.5)));
        const guard = Math.min(94, Math.max(44, q0.scores.guarding + q1.scores.guarding + q2.scores.guarding + Math.round(checkSum * 0.4)));
        const total = Math.round(cerv * 0.40 + thor * 0.35 + guard * 0.25);

        let syndromeName = '頸源性枕下肌張力型（斜角肌呼吸代償）';
        if (answers.q0 === 1) syndromeName = '側睡肩帶受壓型（胸小肌緊鎖）';
        else if (answers.q0 === 3) syndromeName = '腰椎與橫膈膜張力失衡型';
        else if (thor >= cerv && thor >= 74) syndromeName = '胸式淺呼吸代償型（橫膈膜僵滯）';

        return {
          totalScore: total,
          badgeText: total >= 76 ? '筋膜張力高・急需減壓' : '中度姿勢代償・宜重建呼吸',
          syndromeName,
          mirrorTitle: `專為改善「${q0.mirrorTag}」及「${q1.mirrorTag}」嘅 14 晚物理治療減壓方案`,
          mirrorWhyFailed: q2.mirrorText,
          daytimeTip: '力學小貼士：側睡時兩膝中間夾一個薄枕可卸除腰椎扭力；仰睡時確保枕頭邊緣承托頸窩而非只墊高後腦。',
          axisScores: [
            { label: this.axes[0].label, value: cerv },
            { label: this.axes[1].label, value: thor },
            { label: this.axes[2].label, value: guard }
          ],
          valueAnchors: [
            { label: '私家物理治療手力鬆解治療', cost: 'HK$950–$1,400 / 節', note: '每次需排期 45 分鐘' },
            { label: '盲買貴價人體工學枕頭', cost: 'HK$1,200–$2,500', note: '未改呼吸代償依然會頸硬' },
            { label: '14 晚床邊物理減壓伴跑', cost: '一次投入', note: '完成全額抵扣診所線下評估' }
          ]
        };
      },
      prepSteps: [
        '仰臥（或腰下墊薄枕微曲膝），把枕頭拉近至輕柔承托住「頸椎凹位」。',
        '雙手手掌輕輕貼喺下肋骨兩側（胃部兩旁），試聽 5 秒聲景調好音量。',
        '反轉電話蓋低合眼：吸氣感覺雙手向兩側撐開、跟木魚聲微壓枕頭再徹底放軟！'
      ],
      prepSvg: `
        <svg viewBox="0 0 320 135" width="100%" height="135" role="img" aria-label="物理治療仰臥枕頭承托與360度下肋呼吸示意圖">
          <rect x="8" y="8" width="304" height="119" rx="12" fill="none" stroke="currentColor" stroke-opacity="0.22"/>
          <!-- Supine Pillow & Cervical Curve -->
          <line x1="22" y1="92" x2="298" y2="92" stroke="currentColor" stroke-opacity="0.4" stroke-width="2"/>
          <rect x="30" y="68" width="54" height="24" rx="8" fill="#68967E" fill-opacity="0.25" stroke="#68967E" stroke-width="1.6"/>
          <circle cx="56" cy="54" r="16" fill="none" stroke="currentColor" stroke-width="1.8"/>
          <path d="M72 60 Q90 64 106 76 L210 76 L266 86" fill="none" stroke="currentColor" stroke-width="2"/>
          <circle cx="76" cy="68" r="4" fill="#D47A49"/>
          <text x="64" y="114" fill="#D47A49" font-size="12" font-weight="bold" text-anchor="middle">枕承頸窩(微壓15%)</text>
          <!-- 360 Rib Expansion Arrows -->
          <ellipse cx="164" cy="70" rx="22" ry="12" fill="#D47A49" fill-opacity="0.18" stroke="#D47A49" stroke-width="1.6"/>
          <path d="M164 52 L164 40 M158 46 L164 40 L170 46" fill="none" stroke="#68967E" stroke-width="1.8"/>
          <text x="196" y="114" fill="#68967E" font-size="12" font-weight="bold" text-anchor="middle">雙手貼下肋 360°橫向擴張</text>
        </svg>
      `,
      sessions: [
        {
          id: 'day1',
          shortLabel: 'N1 頸枕鬆解',
          title: '第 1 晚｜頸枕減壓：15% 後腦微壓 PIR ＋ 下肋呼吸',
          audioSrc: './audio/physio-day-01.mp3',
          durationSec: 240,
          summary: '物理治療 PIR 神經鬆弛法：後腦輕壓枕頭僅 15% 微力，再隨呼氣完全放軟斜方肌。',
          phases: [
            { type: 'inhale', durationMs: 4000, label: '鼻吸下肋兩側撐開', voice: '鼻吸氣，感受兩手下面嘅下肋骨向左右撐開，心口唔好聳高' },
            { type: 'hold', durationMs: 2500, label: '後腦輕壓枕頭 15% 微力', voice: '後尾枕輕輕向枕頭向下壓一成半微力，唔好痛' },
            { type: 'exhale', durationMs: 6500, label: '徹底卸力慢呼氣', voice: '慢長呼氣，即刻放晒所有力，感受條頸同膊頭向下沉入枕頭' }
          ]
        },
        {
          id: 'day2',
          shortLabel: 'N2 下顎斜方',
          title: '第 2 晚｜上交叉卸力：上斜方肌與顳顎關節鬆弛',
          audioSrc: './audio/physio-day-02.mp3',
          durationSec: 240,
          summary: '解除烏龜頸與夜間咬牙惡性循環，令上背自然貼實床褥。',
          phases: [
            { type: 'inhale', durationMs: 4000, label: '鼻吸擴張背肋', voice: '深吸氣，感覺後面肩胛骨貼近張床' },
            { type: 'hold', durationMs: 2500, label: '兩肩輕輕向下踩 2 秒', voice: '兩邊膊頭輕輕向腳尖方向沉落去，停頓兩秒' },
            { type: 'exhale', durationMs: 6500, label: '張開微隙長呼放軟', voice: '長呼氣，鬆開牙骹，成對肩膊完全卸力' }
          ]
        },
        {
          id: 'day3',
          shortLabel: 'N3 脊柱復位',
          title: '第 3 晚｜脊椎中立：骨盆微傾與胸腰筋膜沉降',
          audioSrc: './audio/physio-day-03.mp3',
          durationSec: 240,
          summary: '適合久坐腰酸客群，用下肋呼吸將腰脊張力交俾床褥或膝下薄枕承托。',
          phases: [
            { type: 'inhale', durationMs: 4000, label: '下腹與腰側橫向吸氣', voice: '吸氣充滿腰部兩側同下肋骨' },
            { type: 'hold', durationMs: 2000, label: '尾龍骨輕停鬆開', voice: '感覺下腰貼平少少，停頓兩秒' },
            { type: 'exhale', durationMs: 7000, label: '長呼釋放腰髖筋膜', voice: '慢慢吐氣，由肋骨到大腿根部完全放軟沉落去' }
          ]
        },
        {
          id: 'sos',
          shortLabel: '🚨 夜痛急救',
          title: '半夜肩頸壓痺急救：無痛調枕 ＋ 下肋降張力',
          audioSrc: './audio/physio-sos.mp3',
          durationSec: 180,
          summary: '半夜肩頸酸醒唔好起身猛扭頸！平躺微調枕位做 360° 慢呼氣關掉疼痛神經警覺。',
          phases: [
            { type: 'inhale', durationMs: 4000, label: '平靜下肋吸氣 4 秒', voice: '唔好扭頸亦唔好睇鐘，雙手放肋旁平靜吸氣' },
            { type: 'hold', durationMs: 3000, label: '溫和停頓放鬆神經', voice: '停頓 3 秒，話俾大腦聽頸肩係安全嘅' },
            { type: 'exhale', durationMs: 7000, label: '慢吐氣關掉肌肉警戒', voice: '慢長呼氣 7 秒，痛感區跟住呼氣一齊鬆軟落去' }
          ]
        }
      ]
    }
  };

  window.SleepShiftModalities = MODALITIES;
})();
