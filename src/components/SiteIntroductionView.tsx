import React, { useState, useRef, useEffect } from 'react';
import { UserCheck, Shield, FileText, Mail, Database, ExternalLink, CheckCircle2, Send, ChevronDown } from 'lucide-react';
import { AdSenseUnit } from './AdSenseManager';
import { Language, pickLang } from '../i18n/dictionary';

interface SiteIntroductionViewProps {
  language?: Language;
  initialPage?: 'about' | 'privacy' | 'terms' | 'contact' | 'data-source';
  onSubTabChange?: (subTab: 'about' | 'privacy' | 'terms' | 'contact' | 'data-source') => void;
}

export function SiteIntroductionView({ 
  language = 'KR', 
  initialPage = 'about',
  onSubTabChange
}: SiteIntroductionViewProps) {
  const [activeSubTab, setActiveSubTab] = useState<'about' | 'privacy' | 'terms' | 'contact' | 'data-source'>(initialPage);
  const [isMobileMoreOpen, setIsMobileMoreOpen] = useState(false);
  const moreMenuRef = useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    setActiveSubTab(initialPage);
    if (initialPage !== 'about') {
      try {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      } catch {
        window.scrollTo(0, 0);
      }
    }
  }, [initialPage]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(event.target as Node)) {
        setIsMobileMoreOpen(false);
      }
    };
    if (isMobileMoreOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isMobileMoreOpen]);

  // Copy feedback state
  const [copiedEmail, setCopiedEmail] = useState(false);

  const officialEmail = 'floreur88@gmail.com';

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(officialEmail);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  const subTabs = [
    {
      id: 'about',
      label: pickLang(language, {
        KR: '운영자 소개',
        EN: 'About Operator',
        JA: '運営者紹介',
        ZH_TW: '營運者介紹',
        ZH_CN: '运营者介绍',
        ES: 'Sobre el creador',
        FR: 'À propos de l’auteur',
      }),
      icon: UserCheck
    },
    {
      id: 'contact',
      label: pickLang(language, {
        KR: '정보 제보 및 문의',
        EN: 'Contact & Feedback',
        JA: '情報提供・お問い合わせ',
        ZH_TW: '資訊回報與聯絡',
        ZH_CN: '信息反馈与联系',
        ES: 'Contacto y sugerencias',
        FR: 'Contact & signalements',
      }),
      icon: Mail
    },
    {
      id: 'privacy',
      label: pickLang(language, {
        KR: '개인정보처리방침',
        EN: 'Privacy Policy',
        JA: 'プライバシーポリシー',
        ZH_TW: '隱私權政策',
        ZH_CN: '隐私政策',
        ES: 'Política de Privacidad',
        FR: 'Politique de Confidentialité',
      }),
      icon: Shield
    },
    {
      id: 'terms',
      label: pickLang(language, {
        KR: '이용약관',
        EN: 'Terms of Service',
        JA: '利用規約',
        ZH_TW: '服務條款',
        ZH_CN: '服务条款',
        ES: 'Términos de Uso',
        FR: 'Conditions d’Utilisation',
      }),
      icon: FileText
    },
    {
      id: 'data-source',
      label: pickLang(language, {
        KR: '데이터 출처',
        EN: 'Data Sources',
        JA: 'データ出典',
        ZH_TW: '資料來源',
        ZH_CN: '数据来源',
        ES: 'Fuentes de Datos',
        FR: 'Sources des Données',
      }),
      icon: Database
    },
  ];

  const handleSelectTab = (tabId: 'about' | 'privacy' | 'terms' | 'contact' | 'data-source') => {
    setActiveSubTab(tabId);
    onSubTabChange?.(tabId);
    setIsMobileMoreOpen(false);
    try {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    } catch {
      window.scrollTo(0, 0);
    }
  };

  // Find currently active secondary tab label if not 'about'
  const currentSecondaryTab = subTabs.find(t => t.id === activeSubTab && t.id !== 'about');

  return (
    <div className="max-w-5xl mx-auto space-y-6 sm:space-y-8 py-3 sm:py-6 text-left animate-fade-in" id="site-intro-container">
      {/* 1. 카테고리 네비게이션 (항상 최상단 배치하여 정책·문의 페이지가 공통 소개글 없이 고유 본문으로 바로 시작) */}
      <div id="site-intro-nav">
        {/* DESKTOP (md+): Minimalist flat horizontal nav matching home screen */}
        <div className="hidden md:block border-b border-[#E5E2DC]">
          <nav
            className="flex items-center space-x-1 sm:space-x-2 min-w-max pb-px"
            aria-label={pickLang(language, {
              KR: '사이트 소개 카테고리',
              EN: 'About & Policy Categories',
              JA: 'サイト紹介カテゴリー',
              ZH_TW: '網站介紹分類',
              ZH_CN: '网站介绍分类',
              ES: 'Categorías de información y políticas',
              FR: 'Catégories à propos et politiques',
            })}
          >
            {subTabs.map(tab => {
              const Icon = tab.icon;
              const isActive = activeSubTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`site-intro-tab-${tab.id}`}
                  onClick={() => handleSelectTab(tab.id as 'about' | 'privacy' | 'terms' | 'contact' | 'data-source')}
                  className={`flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-md text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'text-[#0A2540] bg-[#F1EFEC] font-bold'
                      : 'text-[#4A5568] hover:text-[#11161B] hover:bg-[#F1EFEC]/60'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#8EA85E]' : 'text-slate-400'}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* MOBILE (< md): Optimized with Operator tab first + "More" dropdown for one-glance clarity */}
        <div className="md:hidden border-b border-[#E5E2DC] pb-2 relative" ref={moreMenuRef}>
          <div className="flex items-center gap-2 justify-between">
            <div className="flex items-center gap-1.5 flex-1 min-w-0">
              {/* 운영자 소개 (Always First) */}
              <button
                id="site-intro-mobile-tab-about"
                onClick={() => handleSelectTab('about')}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer shrink-0 ${
                  activeSubTab === 'about'
                    ? 'text-[#0A2540] bg-[#F1EFEC]'
                    : 'text-[#4A5568] hover:bg-[#F1EFEC]/60'
                }`}
              >
                <UserCheck className={`w-3.5 h-3.5 shrink-0 ${activeSubTab === 'about' ? 'text-[#8EA85E]' : 'text-slate-400'}`} />
                <span>{subTabs[0].label}</span>
              </button>

              {/* If a secondary tab is active, display it next to About */}
              {currentSecondaryTab && (
                <div className="flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-bold text-[#0A2540] bg-[#F1EFEC] truncate shrink-0 max-w-[150px]">
                  <currentSecondaryTab.icon className="w-3.5 h-3.5 text-[#0A2540] shrink-0" />
                  <span className="truncate">{currentSecondaryTab.label}</span>
                </div>
              )}
            </div>

            {/* 더보기 (More) Button */}
            <div className="relative shrink-0">
              <button
                type="button"
                id="site-intro-mobile-more-btn"
                onClick={() => setIsMobileMoreOpen(prev => !prev)}
                aria-expanded={isMobileMoreOpen}
                className={`flex items-center gap-1 px-2.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  isMobileMoreOpen || (activeSubTab !== 'about')
                    ? 'text-[#8EA85E] bg-[#8EA85E]/10 border border-[#8EA85E]/30'
                    : 'text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/80'
                }`}
              >
                <span>{pickLang(language, { KR: '더보기', EN: 'More', JA: 'その他', ZH_TW: '更多', ZH_CN: '更多', ES: 'Más', FR: 'Plus' })}</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isMobileMoreOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* More Dropdown Menu */}
              {isMobileMoreOpen && (
                <div 
                  className="absolute right-0 top-full mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-200/90 py-2 z-50 animate-fade-in"
                  role="menu"
                >
                  <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 mb-1">
                    {pickLang(language, { KR: '전체 카테고리', EN: 'All Categories', JA: 'すべてのカテゴリー', ZH_TW: '所有分類', ZH_CN: '所有分类', ES: 'Todas las categorías', FR: 'Toutes les catégories' })}
                  </div>
                  {subTabs.map(tab => {
                    const Icon = tab.icon;
                    const isActive = activeSubTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        role="menuitem"
                        onClick={() => handleSelectTab(tab.id as 'about' | 'privacy' | 'terms' | 'contact' | 'data-source')}
                        className={`w-full flex items-center justify-between px-3.5 py-2.5 text-xs text-left transition-colors cursor-pointer ${
                          isActive 
                            ? 'bg-[#8EA85E]/15 text-[#2D6A4F] font-bold' 
                            : 'text-slate-700 hover:bg-slate-50 font-medium'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#8EA85E]' : 'text-slate-400'}`} />
                          <span>{tab.label}</span>
                        </div>
                        {isActive && <CheckCircle2 className="w-3.5 h-3.5 text-[#8EA85E]" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 2. 소개글 (오직 'about' 탭에서만 노출 — 개인정보·이용약관·문의·데이터출처 페이지에는 반복 노출하지 않음) */}
      {activeSubTab === 'about' && (
      <section className="space-y-6 sm:space-y-8 animate-fade-in text-left" aria-label="Stepless 소개 및 운영자 이야기">
        <div className="flex flex-col md:flex-row items-start gap-6 sm:gap-8">
          <div className="flex-1 space-y-4 text-left">
            <div className="space-y-1">
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-snug">
                {pickLang(language, {
                  KR: '모두를 위한 문턱 없는 여행',
                  EN: 'Barrier-Free Travel for Everyone',
                  JA: 'すべての人のための、段差のない釜山旅',
                  ZH_TW: '為每個人打造的釜山無障礙之旅',
                  ZH_CN: '为每一个人打造的釜山无障碍之旅',
                  ES: 'Un Viaje por Busan Sin Barreras para Todos',
                  FR: 'Un Voyage à Busan Sans Obstacle pour Tous',
                })}
              </h1>
              <p className="text-sm sm:text-base font-bold text-[#8EA85E] leading-relaxed">
                {pickLang(language, {
                  KR: '계단과 턱 앞에서 누구도 망설이지 않도록, 발로 뛰며 만든 무장애 보행 지도입니다.',
                  EN: 'A step-free transit navigation created on foot so no traveler hesitates before stairs.',
                  JA: '階段や段差の前で誰もためらわないように、自分の足で歩いて作ったバリアフリー歩行マップです。',
                  ZH_TW: '為了讓任何人在樓梯與門檻前不再猶豫，親自實地走訪製作的無障礙步行地圖。',
                  ZH_CN: '为了让任何人在楼梯与台阶前不再犹豫，亲自实地走访制作的无障碍步行地图。',
                  ES: 'Un mapa peatonal sin escalones verificado a pie para que ningún viajero se detenga ante una escalera.',
                  FR: 'Une carte piétonne sans marche vérifiée sur le terrain pour qu’aucun voyageur n’hésite devant un escalier.',
                })}
              </p>
            </div>

            {/* Mobile Hero Image */}
            <div className="md:hidden w-full my-2">
              <div className="relative rounded-2xl overflow-hidden shadow-sm border border-slate-100">
                <img 
                  src="/images/busan_travelers_about_1782566089566.jpg" 
                  alt="Stepless Busan Walk"
                  className="w-full aspect-[16/10] object-cover"
                />
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/70 to-transparent p-2 text-white text-[11px] font-semibold text-center">
                  {pickLang(language, {
                    KR: '부산 전역 엘리베이터 및 무단차 동선 현장 점검',
                    EN: 'Direct Field Inspection Across Busan Metro',
                    JA: '釜山全域のエレベーターおよび段差なし動線を現地調査',
                    ZH_TW: '釜山全境電梯與無階梯動線實地勘查',
                    ZH_CN: '釜山全境直梯与无台阶动线实地勘查',
                    ES: 'Inspección directa en terreno de ascensores y rutas sin escalones en Busan',
                    FR: 'Inspection directe sur le terrain des ascenseurs et itinéraires sans marche à Busan',
                  })}
                </div>
              </div>
            </div>

            {/* Unified Narrative */}
            <div className="space-y-3 text-slate-700 text-sm sm:text-base leading-relaxed font-medium">
              <p>
                {pickLang(language, {
                  KR: '매일 걷던 출퇴근길, 무거운 캐리어와 유모차를 들고 가파른 지하철 계단 앞에서 막막해하던 여행자들을 마주했습니다. 바로 옆에 편리한 엘리베이터가 있어도 안내가 부족해 땀 흘리는 모습을 보며, 현장 보행 동선을 직접 발로 확인하는 지도를 시작했습니다.',
                  EN: 'During daily commutes across Busan, I often witnessed travelers with heavy luggage and baby strollers struggling before steep subway stairs—unaware that a convenient elevator was already located right at the adjacent exit.',
                  JA: '毎日の通勤路で、重いスーツケースやベビーカーを抱え、急な地下鉄の階段の前で途方に暮れる旅行者を何度も目にしました。すぐ隣の出口に便利なエレベーターがあるのに案内が足りず苦労している姿を見て、現地の歩行ルートを自分の足で確かめるマップ作りを始めました。',
                  ZH_TW: '在每天上下班的路上，我常看到推著沉重行李箱與嬰兒車的旅客，在陡峭的地鐵樓梯前不知所措。明明旁邊出口就有方便的電梯，卻因為指引不足而滿頭大汗——這讓我決定開始親自走訪現場，製作這份無障礙動線地圖。',
                  ZH_CN: '在每天上下班的路上，我常看到推着沉重行李箱与婴儿车的旅客，在陡峭的地铁楼梯前不知所措。明明旁边出口就有方便的直梯，却因为指引不足而满头大汗——这让我决定开始亲自走访现场，制作这份无障碍动线地图。',
                  ES: 'En mis trayectos diarios por Busan, veía con frecuencia a viajeros con maletas pesadas y cochecitos de bebé detenidos frente a empinadas escaleras de metro, sin saber que en la salida contigua había un ascensor directo.',
                  FR: 'Lors de mes trajets quotidiens à Busan, j’ai souvent vu des voyageurs avec de lourdes valises ou une poussette démunis devant des escaliers de métro abrupts, sans savoir qu’un ascenseur pratique se trouvait juste à la sortie voisine.',
                })}
              </p>
              <p>
                {pickLang(language, {
                  KR: '저는 부산에서 나고 자란 부산 사람입니다. 휠체어를 탄 분도, 아이와 함께 온 부모님도 계단이나 턱 때문에 발길을 돌리지 않고 부산의 푸른 바다와 맛있는 골목을 마음껏 누리셨으면 좋겠습니다.',
                  EN: 'Born and raised in Busan, I wanted wheelchair users, parents with strollers, seniors, and travelers to explore this city freely without being stopped by steps.',
                  JA: '私は釜山で生まれ育った釜山っ子です。車椅子の方も、お子様連れのご家族も、階段や段差のせいで足を止めることなく、釜山の青い海と美味しい路地を存分に楽しんでいただきたいと願っています。',
                  ZH_TW: '我是在釜山土生土長的釜山人。希望無論是輪椅使用者、帶著孩子出遊的父母，還是長輩與推行李的旅客，都不會因為樓梯或門檻而卻步，能盡情享受釜山蔚藍的大海與美味巷弄。',
                  ZH_CN: '我是在釜山土生土长的釜山人。希望无论是轮椅使用者、带着孩子出游的父母，还是长辈与推行李的旅客，都不会因为楼梯或台阶而却步，能尽情享受釜山蔚蓝的大海与美味巷弄。',
                  ES: 'Nacido y criado en Busan, quería que las personas en silla de ruedas, las familias con cochecito, las personas mayores y los viajeros disfrutaran libremente del mar azul y la gastronomía de Busan sin que los escalones fueran un obstáculo.',
                  FR: 'Né et ayant grandi à Busan, je souhaitais que les personnes en fauteuil roulant, les familles avec poussette, les seniors et les voyageurs puissent profiter librement de la mer et des ruelles gourmandes de Busan sans être freinés par des marches.',
                })}
              </p>
              <p>
                {pickLang(language, {
                  KR: 'Stepless는 유료 회원가입이나 별도의 이용료 없이 누구나 무료로 열람할 수 있는 열린 이동 가이드입니다. 지속적인 현장 동선 점검과 서버 운영을 위해 비침해적인 범위 내에서 최소한의 운영 광고만 게재하며, 부산을 찾는 모든 분들이 “참 정 많고 따뜻했던 부산”이라는 기억으로 다시 찾아주시길 바라는 진심으로 다듬어 가고 있습니다.',
                  EN: 'Stepless is an open travel guide free for everyone to browse without sign-ups or subscription fees. To sustain ongoing field inspections and server hosting, only minimal non-intrusive ads are operated—with our sole hope being that every visitor remembers Busan as a warm, welcoming city.',
                  JA: 'Steplessは会員登録や利用料金なしでどなたでも無料で閲覧できるオープンな移動ガイドです。継続的な現地調査とサーバー運営のため、閲覧の妨げにならない最小限の運営広告のみを掲載し、釜山を訪れる皆様が「本当に温かくて優しい街・釜山だった」とまた訪れてくださることを願って制作しています。',
                  ZH_TW: 'Stepless 是無需註冊會員或支付任何費用、任何人都能免費瀏覽的公開移動指南。為維持長期的實地路線勘查與伺服器營運，僅於不干擾閱讀的範圍內配置最低限度的營運廣告，期盼每位來到釜山的旅人都能帶著溫暖美好的回憶再次造訪。',
                  ZH_CN: 'Stepless 是无需注册会员或支付任何费用、任何人都能免费浏览的公开出行指南。为维持长期的实地路线勘查与服务器运营，仅在不干扰阅读的范围内配置最低限度的运营广告，期盼每位来到釜山的旅人都能带着温暖美好的回忆再次造访。',
                  ES: 'Stepless es una guía abierta y gratuita para todos los viajeros, sin registros ni cuotas de suscripción. Para sostener las inspecciones continuas en terreno y el mantenimiento del servidor, solo mostramos publicidad mínima no intrusiva, con el deseo de que todos recuerden a Busán como una ciudad cálida y acogedora.',
                  FR: 'Stepless est un guide ouvert et gratuit pour tous les voyageurs, sans inscription ni abonnement payant. Afin de financer les vérifications régulières sur le terrain et l’hébergement du serveur, seules des annonces discrètes et minimales sont diffusées, avec le souhait que chacun garde le souvenir d’une ville de Busan chaleureuse et accueillante.',
                })}
              </p>
            </div>

            {/* Core Principles - Clean list without boxes */}
            <div className="pt-3 border-t border-slate-200/80 space-y-2">
              <div className="flex items-start gap-2 text-xs sm:text-sm text-slate-700">
                <span className="text-[#8EA85E] font-bold shrink-0 mt-0.5">✓</span>
                <div>
                  <strong className="text-slate-900 font-bold">
                    {pickLang(language, {
                      KR: '발로 뛴 실질적 무단차 동선: ',
                      EN: 'Verified Step-Free Paths: ',
                      JA: '自分の足で確かめた段差なし動線：',
                      ZH_TW: '親自走訪驗證的無階梯動線：',
                      ZH_CN: '亲自走访验证的无台阶动线：',
                      ES: 'Rutas sin escalones verificadas a pie: ',
                      FR: 'Itinéraires sans marche vérifiés à pied : ',
                    })}
                  </strong>
                  <span>
                    {pickLang(language, {
                      KR: '엘리베이터와 경사로를 현장에서 직접 걸으며 검증한 경로만 안내합니다.',
                      EN: 'Directly walking and verifying elevators and ramps on site.',
                      JA: 'エレベーターやスロープを現地で実際に歩いて確認したルートのみをご案内します。',
                      ZH_TW: '僅提供在現場親自步行確認過的電梯與斜坡路線。',
                      ZH_CN: '仅提供在现场亲自步行确认过的直梯与坡道线路。',
                      ES: 'Solo recomendamos ascensores y rampas comprobados personalmente en el lugar.',
                      FR: 'Nous n’indiquons que les ascenseurs et rampes vérifiés directement sur place.',
                    })}
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-2 text-xs sm:text-sm text-slate-700">
                <span className="text-[#8EA85E] font-bold shrink-0 mt-0.5">✓</span>
                <div>
                  <strong className="text-slate-900 font-bold">
                    {pickLang(language, {
                      KR: '100% 무료 열린 공익 가이드: ',
                      EN: '100% Free Public Guide: ',
                      JA: '100%無料のオープン公益ガイド：',
                      ZH_TW: '100% 免費公開的公益指南：',
                      ZH_CN: '100% 免费公开的公益指南：',
                      ES: 'Guía pública 100 % gratuita: ',
                      FR: 'Guide citoyen 100 % gratuit : ',
                    })}
                  </strong>
                  <span>
                    {pickLang(language, {
                      KR: '상업적 대가나 차별 없이 누구나 자유롭게 이용할 수 있습니다.',
                      EN: 'Accessible to all travelers without commercial bias or fees.',
                      JA: '商業的な偏りなく、どなたでも無料で自由にご利用いただけます。',
                      ZH_TW: '無任何商業偏頗或收費，任何人都能自由使用。',
                      ZH_CN: '无任何商业偏颇或收费，任何人都能自由使用。',
                      ES: 'Abierta a todos los viajeros sin tarifas ni intereses comerciales.',
                      FR: 'Accessible gratuitement à tous les voyageurs, sans frais ni publicité trompeuse.',
                    })}
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-2 text-xs sm:text-sm text-slate-700">
                <span className="text-[#8EA85E] font-bold shrink-0 mt-0.5">✓</span>
                <div>
                  <strong className="text-slate-900 font-bold">
                    {pickLang(language, {
                      KR: '정이 넘치는 부산 로컬 큐레이션: ',
                      EN: 'Warm Local Curation: ',
                      JA: '地元釜山ならではの温かいキュレーション：',
                      ZH_TW: '充滿人情味的釜山在地精選：',
                      ZH_CN: '充满人情味的釜山本地精选：',
                      ES: 'Recomendaciones auténticas de un local de Busan: ',
                      FR: 'Sélection locale chaleureuse d’un habitant de Busan : ',
                    })}
                  </strong>
                  <span>
                    {pickLang(language, {
                      KR: '부산 토박이만이 아는 입구 평평한 맛집, 바다 산책로, 축제 정보를 전합니다.',
                      EN: 'Authentic local curation with barrier-free spots, seaside paths, and festivals.',
                      JA: '地元民だからこそ知る段差のない名店、海辺の散歩道、祭り情報をお届けします。',
                      ZH_TW: '分享只有在地人才知道的平坦入口美食、海濱步道與慶典資訊。',
                      ZH_CN: '分享只有本地人才知道的平坦入口美食、海滨步道与庆典资讯。',
                      ES: 'Compartimos restaurantes con entrada llana, paseos marítimos y festivales que solo un local conoce.',
                      FR: 'Restaurants de plain-pied, promenades en bord de mer et festivals sélectionnés par un natif de Busan.',
                    })}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Desktop Side Hero Image */}
          <div className="hidden md:block md:w-80 shrink-0 sticky top-24">
            <div className="relative rounded-2xl overflow-hidden shadow-md border border-slate-100">
              <img 
                src="/images/busan_travelers_about_1782566089566.jpg" 
                alt="Stepless Busan Walk"
                className="w-full aspect-[4/3] object-cover"
              />
              <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/70 to-transparent p-3 text-white text-xs font-semibold text-center">
                {pickLang(language, {
                  KR: '부산 보행 동선 현장 직접 점검',
                  EN: 'Verified On-Site in Busan',
                  JA: '釜山の歩行ルートを現地で直接調査',
                  ZH_TW: '釜山步行路線現場親自勘查',
                  ZH_CN: '釜山步行路线现场亲自勘查',
                  ES: 'Verificado directamente en terreno en Busan',
                  FR: 'Vérifié directement sur le terrain à Busan',
                })}
              </div>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* 3. 하단 탭별 상세 내용 */}
      {/* PAGE 1: 운영자 소개 활성화 시 (에디터 프로필 & 미니 Q&A) */}
      {activeSubTab === 'about' && (
        <div className="space-y-6 animate-fade-in text-left pt-1 sm:pt-2">
          {/* Editor Header */}
          <div className="space-y-1">
            <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <UserCheck className="w-5 h-5 sm:w-6 sm:h-6 text-[#8EA85E] shrink-0" />
              <span>
                {pickLang(language, {
                  KR: '에디터 : 플로레르',
                  EN: 'Editor : Floreur',
                  JA: 'エディター：フロレール (Floreur)',
                  ZH_TW: '編輯：Floreur',
                  ZH_CN: '编辑：Floreur',
                  ES: 'Editor : Floreur',
                  FR: 'Éditeur : Floreur',
                })}
              </span>
            </h3>
            <p className="text-sm sm:text-base text-slate-600 font-medium leading-relaxed">
              {pickLang(language, {
                KR: '“부산에서 나고 자라 매일 걷는 길, 여행자분들의 가벼운 발걸음을 위해 발로 뜁니다.”',
                EN: '“Born and raised in Busan, walking these streets every day to ensure light, joyful steps for all travelers.”',
                JA: '「釜山で生まれ育ち毎日歩くこの街を、旅行者の皆様が軽やかな足取りで歩けるよう自分の足で調査しています。」',
                ZH_TW: '「在釜山土生土長、每天行走的街道，為了讓旅人們擁有輕快的步伐而親自奔走。」',
                ZH_CN: '“在釜山土生土长、每天行走的街道，为了让旅人们拥有轻快的步伐而亲自奔走。”',
                ES: '«Nacido y criado en Busan, recorro estas calles cada día para que todos los viajeros disfruten de un paseo cómodo y sin barreras.»',
                FR: '« Né et ayant grandi à Busan, je parcours ces rues chaque jour pour offrir à tous les voyageurs des déplacements fluides et sans obstacle. »',
              })}
            </p>
          </div>

          {/* Q&A List */}
          <div className="space-y-4 pt-2 border-t border-slate-200/80">
            <div className="space-y-1.5">
              <h4 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
                <span className="text-[#8EA85E] font-black">Q.</span>
                <span>
                  {pickLang(language, {
                    KR: '혼자서 이 넓은 부산을 어떻게 점검하나요?',
                    EN: 'How do you inspect such a vast city alone?',
                    JA: '一人でこの広い釜山をどうやって調査しているのですか？',
                    ZH_TW: '一個人如何勘查這麼廣大的釜山？',
                    ZH_CN: '一个人如何勘查这么广大的釜山？',
                    ES: '¿Cómo inspeccionas una ciudad tan grande tú solo?',
                    FR: 'Comment inspectez-vous une ville aussi vaste à vous seul ?',
                  })}
                </span>
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium pl-4 sm:pl-5 border-l-2 border-[#8EA85E]/30">
                {pickLang(language, {
                  KR: '“퇴근길이나 평소에 카페나 공공 장소를 직접 걸어보고, 여행명소를 방문한 여행자분들의 따뜻한 제보 메일로 지도를 함께 다듬어가고 있습니다.”',
                  EN: '“I walk on foot during commutes, visits to cafes, and public spots, and refine the guide together with warm feedback emails from travelers.”',
                  JA: '「仕事帰りや休日にカフェや公共スポットを実際に歩いて確認し、観光地を訪れた旅行者の皆様からの温かい情報提供メールと共にマップを磨いています。」',
                  ZH_TW: '「利用下班路途或平時親自走訪咖啡廳與公共場所，並結合造訪景點的旅客們寄來的溫暖回報信件，一起完善這份地圖。」',
                  ZH_CN: '“利用下班路途或平时亲自走访咖啡厅与公共场所，并结合造访景点的旅客们发来的温暖反馈邮件，一起完善这份地图。”',
                  ES: '«Reviso personalmente las estaciones, cafeterías y espacios públicos en mis desplazamientos diarios, y actualizo el mapa junto con los amables correos de viajeros que visitan Busan.»',
                  FR: '« Je vérifie les stations, cafés et lieux publics à pied au quotidien, et j’affine la carte grâce aux précieux retours envoyés par les voyageurs. »',
                })}
              </p>
            </div>

            <div className="space-y-1.5">
              <h4 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
                <span className="text-[#8EA85E] font-black">Q.</span>
                <span>
                  {pickLang(language, {
                    KR: '운영하면서 가장 기뻤던 순간은?',
                    EN: 'What has been the most rewarding moment?',
                    JA: '運営していて一番嬉しかった瞬間は？',
                    ZH_TW: '營運過程中最開心的時刻是？',
                    ZH_CN: '运营过程中最开心的时刻是？',
                    ES: '¿Cuál ha sido el momento más gratificante?',
                    FR: 'Quel a été votre moment le plus gratifiant ?',
                  })}
                </span>
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium pl-4 sm:pl-5 border-l-2 border-[#8EA85E]/30">
                {pickLang(language, {
                  KR: '“‘아기 유모차를 끌고 부산에 왔는데, 지하철 출구를 편안하게 이용하며 여행했다’는 메일을 받았을 때 가장 큰 보람을 느낍니다.”',
                  EN: '“The greatest reward is receiving emails like: ‘I visited Busan with a baby stroller and traveled comfortably thanks to the station exit guide.’”',
                  JA: '「『ベビーカーを押して釜山に来ましたが、地下鉄の出口案内のおかげで快適に旅ができました』というメールをいただいた時が一番のやりがいです。」',
                  ZH_TW: '「收到『推著嬰兒車來到釜山，多虧有地鐵出口指南才能輕鬆舒適地旅行』這樣的來信時，讓我感到最有成就感。」',
                  ZH_CN: '“收到‘推着婴儿车来到釜山，多亏有地铁出口指南才能轻松舒适地旅行’这样的来信时，让我感到最有成就感。”',
                  ES: '«La mayor satisfacción es recibir mensajes como: "Vinimos a Busan con el cochecito del bebé y pudimos viajar cómodamente gracias a la guía de salidas del metro".»',
                  FR: '« Ma plus grande fierté est de recevoir des messages tels que : "Nous sommes venus à Busan avec une poussette et avons pu voyager sereinement grâce au guide des sorties de métro." »',
                })}
              </p>
            </div>

            <div className="space-y-1.5">
              <h4 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
                <span className="text-[#8EA85E] font-black">Q.</span>
                <span>
                  {pickLang(language, {
                    KR: '앞으로 Stepless가 꿈꾸는 바람은?',
                    EN: 'What is your future hope for Stepless?',
                    JA: 'これからSteplessが目指す願いは？',
                    ZH_TW: 'Stepless 未來期許的願景是什麼？',
                    ZH_CN: 'Stepless 未来期许的愿景是什么？',
                    ES: '¿Cuál es tu deseo para el futuro de Stepless?',
                    FR: 'Quel est votre souhait pour l’avenir de Stepless ?',
                  })}
                </span>
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium pl-4 sm:pl-5 border-l-2 border-[#8EA85E]/30">
                {pickLang(language, {
                  KR: '“계단이나 턱 때문에 누군가의 발걸음이 멈추지 않는 것, 그리고 부산을 다녀간 모든 분들이 ‘참 따뜻하고 다정했던 부산’으로 기억하며 언제든 다시 찾아주시는 것입니다.”',
                  EN: '“That no one has to stop their journey because of steps or curbs, and that everyone remembers Busan as a warm, hospitable city they want to visit again.”',
                  JA: '「階段や段差のせいで誰かの足取りが止まらないこと、そして釜山を訪れたすべての方が『本当に温かくて優しい街・釜山』として記憶し、いつでもまた訪れてくださることです。」',
                  ZH_TW: '「希望沒有任何人的腳步因為樓梯或門檻而停下，也希望每位來過釜山的朋友都能記住『既溫暖又親切的釜山』，隨時再次造訪。」',
                  ZH_CN: '“希望没有任何人的脚步因为楼梯或台阶而停下，也希望每位来过釜山的朋友都能记住‘既温暖又亲切的釜山’，随时再次造访。”',
                  ES: '«Que nadie tenga que detener su viaje por culpa de escalones o bordillos, y que todos recuerden a Busan como una ciudad cálida y amable a la que siempre quieran regresar.»',
                  FR: '« Que personne ne soit arrêté dans son voyage par des marches ou des trottoirs, et que chacun garde le souvenir d’une ville de Busan chaleureuse et bienveillante. »',
                })}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* PAGE 2: 정보 오류 요청 제보 및 문의 (Inquiry & Data Corrections) */}
      {activeSubTab === 'contact' && (
        <div className="space-y-4 sm:space-y-5 animate-fade-in text-left pt-1 sm:pt-2">
          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <Mail className="w-5 h-5 sm:w-6 sm:h-6 text-[#8EA85E] shrink-0" />
              <span>
                {pickLang(language, {
                  KR: '정보 오류 요청 제보 및 공식 문의',
                  EN: 'Inquiries & Field Feedback',
                  JA: '情報修正のご連絡・公式お問い合わせ',
                  ZH_TW: '資訊勘誤回報與官方聯絡',
                  ZH_CN: '信息勘误反馈与官方联系',
                  ES: 'Consultas Oficiales y Reporte de Correcciones',
                  FR: 'Contact Officiel et Signalement de Mises à Jour',
                })}
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium">
              {pickLang(language, {
                KR: '부산 지하철역 엘리베이터 위치, 출구 정정, 시설 공사 정보 제보 및 서비스 공식 문의 창구',
                EN: 'Official contact channel for elevator maintenance feedback, exit corrections, and service inquiries.',
                JA: '釜山地下鉄駅のエレベーター位置、出口情報の修正、工事情報の提供および公式お問い合わせ窓口',
                ZH_TW: '釜山地鐵站電梯位置、出口更正、設施施工回報及服務官方聯絡窗口',
                ZH_CN: '釜山地铁站直梯位置、出口更正、设施施工反馈及服务官方联系窗口',
                ES: 'Canal oficial para informar sobre mantenimiento de ascensores, corrección de salidas y consultas del servicio.',
                FR: 'Canal officiel pour signaler la maintenance d’un ascenseur, une mise à jour de sortie ou toute question.',
              })}
            </p>
          </div>

          <p className="text-sm sm:text-base text-slate-700 leading-relaxed font-medium">
            {pickLang(language, {
              KR: '부산 지하철 배리어프리 정보 정정 요청, 공사 제보 및 제휴·광고 정책 문의는 아래 공식 이메일로 보내주시면 운영자 플로레르가 신속히 확인 후 답변 드립니다.',
              EN: 'For transit corrections, out-of-order elevator alerts, or privacy inquiries, contact the operator directly via our verified email below.',
              JA: '釜山地下鉄のバリアフリー情報の修正リクエスト、点検・工事の通報、お問い合わせは下記の公式メールまでお送りください。運営者が確認の上、迅速にご返信いたします。',
              ZH_TW: '若需更正釜山地鐵無障礙資訊、回報電梯施工或洽詢服務事宜，請寄信至下方官方信箱，營運者確認後將儘速回覆。',
              ZH_CN: '若需更正釜山地铁无障碍信息、反馈直梯施工或洽询服务事宜，请发送邮件至下方官方邮箱，运营者确认后将尽快回复。',
              ES: 'Para correcciones de datos de accesibilidad, avisos de obras en ascensores o consultas sobre privacidad, escríbenos directamente al correo oficial indicado abajo.',
              FR: 'Pour toute correction d’accessibilité, alerte de travaux d’ascenseur ou question relative à la confidentialité, contactez directement l’éditeur à l’adresse e-mail officielle ci-dessous.',
            })}
          </p>

          <div className="pt-1 flex flex-wrap items-center gap-2.5 sm:gap-3 text-sm">
            <a 
              href={`mailto:${officialEmail}?subject=${encodeURIComponent(language === 'KR' ? '[스탭리스] 정보 오류 제보 및 문의' : '[Stepless] Inquiry & Feedback')}`}
              className="text-base sm:text-lg font-black text-[#2D6A4F] hover:underline font-mono mr-1"
            >
              {officialEmail}
            </a>

            <button
              type="button"
              onClick={handleCopyEmail}
              className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 shadow-2xs"
            >
              {copiedEmail ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700 font-bold">
                    {pickLang(language, { KR: '복사됨!', EN: 'Copied!', JA: 'コピー完了！', ZH_TW: '已複製！', ZH_CN: '已复制！', ES: '¡Copiado!', FR: 'Copié !' })}
                  </span>
                </>
              ) : (
                <span>
                  {pickLang(language, { KR: '주소 복사', EN: 'Copy', JA: 'アドレスをコピー', ZH_TW: '複製信箱', ZH_CN: '复制邮箱', ES: 'Copiar correo', FR: 'Copier l’adresse' })}
                </span>
              )}
            </button>

            <a
              href={`mailto:${officialEmail}?subject=${encodeURIComponent(language === 'KR' ? '[스탭리스] 정보 오류 제보 및 문의' : '[Stepless] Feedback & Inquiry')}&body=${encodeURIComponent(language === 'KR' ? '[스탭리스 정보 오류 제보 및 문의]\n\n- 역명/출구:\n- 오류/의견 내용:\n\n* 플로레르 대표 이메일(floreur88@gmail.com)로 발송됩니다.' : '[Stepless Inquiry & Report]\n\n- Station / Exit:\n- Details:\n\n* Directly routed to publisher (floreur88@gmail.com).')}`}
              className="px-3.5 py-1.5 bg-[#8EA85E] hover:bg-[#7b944f] text-white font-bold text-xs rounded-xl transition-all shadow-2xs active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>
                {pickLang(language, { KR: '메일 보내기', EN: 'Send Mail', JA: 'メールを送る', ZH_TW: '發送郵件', ZH_CN: '发送邮件', ES: 'Enviar correo', FR: 'Envoyer un e-mail' })}
              </span>
            </a>
          </div>
        </div>
      )}

      {/* PAGE 3: 개인정보처리방침 (Privacy Policy) */}
      {activeSubTab === 'privacy' && (
        <div className="space-y-6 animate-fade-in text-left pt-1 sm:pt-2 text-xs sm:text-sm text-slate-700 leading-relaxed">
          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <Shield className="w-5 h-5 sm:w-6 sm:h-6 text-[#8EA85E] shrink-0" />
              <span>{pickLang(language, { KR: '개인정보처리방침', EN: 'Privacy Policy', JA: 'プライバシーポリシー', ZH_TW: '隱私權政策', ZH_CN: '隐私政策', ES: 'Política de Privacidad', FR: 'Politique de Confidentialité' })}</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium">
              {pickLang(language, {
                KR: '쿠키·광고·분석·위치·제보 데이터 처리 수칙 및 프라이버시 보호 안내',
                EN: 'Cookie disclosure, personalized advertising, geolocation data, and privacy protection guidelines.',
                JA: 'Cookie・広告・分析・位置情報・お問い合わせデータの取り扱いおよびプライバシー保護に関するご案内',
                ZH_TW: 'Cookie、廣告、分析、位置資訊與回報資料處理原則及隱私保護說明',
                ZH_CN: 'Cookie、广告、分析、位置信息与反馈数据处理原则及隐私保护说明',
                ES: 'Información sobre cookies, publicidad personalizada, geolocalización y protección de datos.',
                FR: 'Informations sur les cookies, la publicité personnalisée, la géolocalisation et la protection des données.',
              })}
            </p>
          </div>

          <div className="text-xs sm:text-sm font-medium text-slate-700 leading-relaxed border-l-2 border-[#8EA85E] pl-3 sm:pl-4 py-1">
            {pickLang(language, {
              KR: 'Stepless는 회원가입, 로그인, 주민등록번호 수집 등 직접 식별이 가능한 개인정보를 일절 저장하거나 요구하지 않는 프라이버시 보호 중심 서비스입니다.',
              EN: 'Stepless is a privacy-first service that does not collect, store, or require personal identifiers like logins, phone numbers, or national identification numbers.',
              JA: 'Steplessは会員登録やログイン、個人識別情報の収集を一切行わないプライバシー重視のサービスです。',
              ZH_TW: 'Stepless 是以隱私保護為核心的服務，完全不要求會員註冊、登入，亦不收集或儲存任何可識別個人身分的資料。',
              ZH_CN: 'Stepless 是以隐私保护为核心的服务，完全不要求会员注册、登录，亦不收集或存储任何可识别个人身份的信息。',
              ES: 'Stepless es un servicio centrado en la privacidad que no solicita registro ni inicio de sesión, ni almacena datos personales identificables como números de teléfono o documentos de identidad.',
              FR: 'Stepless est un service axé sur le respect de la vie privée qui n’exige ni inscription ni connexion, et ne collecte aucune donnée d’identification personnelle telle que numéro de téléphone ou pièce d’identité.',
            })}
          </div>

          <div className="space-y-5 pt-2 border-t border-slate-200/80">
            <div>
              <h2 className="font-extrabold text-slate-900 text-sm sm:text-base mb-1.5 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#8EA85E]"></span>
                <span>{pickLang(language, { KR: '1. 위치정보(Geolocation) 처리 안내', EN: '1. Geolocation Data Handling', JA: '1. 位置情報（Geolocation）の取り扱い', ZH_TW: '1. 位置資訊（Geolocation）處理說明', ZH_CN: '1. 位置信息（Geolocation）处理说明', ES: '1. Tratamiento de Datos de Geolocalización', FR: '1. Traitement des Données de Géolocalisation' })}</span>
              </h2>
              <p className="font-medium text-slate-600 leading-relaxed pl-3 sm:pl-3.5">
                {pickLang(language, {
                  KR: "'내 주변 역 및 출구 검색' 기능을 사용할 때 이용자의 위치 정보(GPS 및 네트워크 좌표)는 사용자의 브라우저 동의 하에 단말기 내부에서 일회성 거리 계산 용도로만 활용됩니다. 해당 위치 데이터는 외부 서버로 전송되거나 저장되지 않으며 연산 즉시 파기됩니다.",
                  EN: 'When using nearby station search, your GPS/network coordinates are processed strictly inside your device browser session for one-time distance calculation. No location history is transmitted to or stored on remote servers.',
                  JA: '周辺駅検索機能を利用する際の位置情報（GPS座標）は、ブラウザの許可のもと端末内での一時的な距離計算にのみ使用され、外部サーバーへの送信や保存は一切行われません。',
                  ZH_TW: '使用附近車站搜尋功能時，您的位置資訊（GPS 座標）僅在瀏覽器授權下於裝置內部進行單次距離計算，不會傳送或儲存至外部伺服器。',
                  ZH_CN: '使用附近车站搜索功能时，您的位置信息（GPS 坐标）仅在浏览器授权下于设备内部进行单次距离计算，不会传输或存储至外部服务器。',
                  ES: 'Al utilizar la búsqueda de estaciones cercanas, tus coordenadas GPS se procesan únicamente dentro del navegador de tu dispositivo con tu permiso para calcular la distancia puntual. Ningún dato de ubicación se envía ni se guarda en servidores externos.',
                  FR: 'Lorsque vous utilisez la recherche de station à proximité, vos coordonnées GPS sont traitées uniquement en local dans votre navigateur, avec votre autorisation, pour un calcul ponctuel de distance. Aucune donnée de localisation n’est transmise ni stockée sur nos serveurs.',
                })}
              </p>
            </div>

            <div>
              <h2 className="font-extrabold text-slate-900 text-sm sm:text-base mb-1.5 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#8EA85E]"></span>
                <span>{pickLang(language, { KR: '2. 쿠키(Cookie) 수집 및 이용 목적', EN: '2. Cookies & Purpose of Collection', JA: '2. Cookieの利用目的', ZH_TW: '2. Cookie 收集與使用目的', ZH_CN: '2. Cookie 收集与使用目的', ES: '2. Uso de Cookies y Almacenamiento Local', FR: '2. Utilisation des Cookies et du Stockage Local' })}</span>
              </h2>
              <p className="font-medium text-slate-600 leading-relaxed pl-3 sm:pl-3.5">
                {pickLang(language, {
                  KR: '쿠키는 웹사이트 이용 시 이용자의 브라우저에 저장되는 소규모 텍스트 파일입니다. 본 서비스는 사용자 환경설정(언어 선택 등) 유지, 접속 품질 향상, 그리고 서비스의 지속적인 데이터 업데이트 운영을 위한 타사 서비스 연동 시 쿠키를 활용할 수 있습니다.',
                  EN: 'Cookies are small text files stored in your browser. We use cookies to remember preferences (such as language), optimize performance, and support third-party integrations essential for maintaining data updates.',
                  JA: '当サービスでは、言語設定などのユーザー設定の保持、表示品質の向上、およびサービス運営を支える外部連携のためにCookieを使用する場合があります。',
                  ZH_TW: '本服務可能會使用 Cookie 以保存您的語言偏好設定、提升連線品質，並支援維持資料更新所需的第三方服務整合。',
                  ZH_CN: '本服务可能会使用 Cookie 以保存您的语言偏好设置、提升访问品质，并支持维持数据更新所需的第三方服务集成。',
                  ES: 'Las cookies son pequeños archivos de texto almacenados en tu navegador. Utilizamos cookies y almacenamiento local para recordar tus preferencias (como el idioma o tu ruta guardada), mejorar el rendimiento y permitir integraciones esenciales del servicio.',
                  FR: 'Les cookies sont de petits fichiers texte enregistrés dans votre navigateur. Nous utilisons des cookies et le stockage local pour mémoriser vos préférences (comme la langue ou votre itinéraire), optimiser l’affichage et assurer le fonctionnement des services partenaires.',
                })}
              </p>
            </div>

            <div>
              <h2 className="font-extrabold text-slate-900 text-sm sm:text-base mb-1.5 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#8EA85E]"></span>
                <span>{pickLang(language, { KR: '3. 웹/앱 서비스 사용 분석(Analytics)', EN: '3. Anonymous Web Analytics', JA: '3. 匿名アクセス解析（Analytics）', ZH_TW: '3. 匿名網站使用分析（Analytics）', ZH_CN: '3. 匿名网站使用分析（Analytics）', ES: '3. Estadísticas Anónimas de Uso (Analytics)', FR: '3. Mesure d’Audience Anonyme (Analytics)' })}</span>
              </h2>
              <p className="font-medium text-slate-600 leading-relaxed pl-3 sm:pl-3.5">
                {pickLang(language, {
                  KR: '본 웹사이트는 이용자의 방문 패턴, 검색 빈도가 높은 주요 역, 접속 기기 유형 등 익명의 통계성 데이터(Analytics)를 수집 및 분석할 수 있습니다. 수집된 통계 데이터는 오직 서비스 기능 개선 및 보행자 동선 가이드 품질 향상 목적으로만 활용되며 개인을 식별하지 않습니다.',
                  EN: 'We may process anonymous analytics regarding aggregate visit frequency and device types. This anonymous statistical data is used solely to improve navigation guide quality and does not identify individuals.',
                  JA: '当サイトでは、訪問傾向やよく検索される駅などの匿名統計データを分析する場合があります。これらは歩行ガイドの品質向上のみに使用され、個人を特定することはありません。',
                  ZH_TW: '本網站可能會分析熱門搜尋車站與裝置類型等匿名統計資料，僅用於提升無障礙動線指南品質，不會識別個人身分。',
                  ZH_CN: '本网站可能会分析热门搜索车站与设备类型等匿名统计数据，仅用于提升无障碍动线指南品质，不会识别个人身份。',
                  ES: 'Este sitio web puede recopilar estadísticas agregadas y anónimas sobre tendencias de visita, estaciones más consultadas y tipos de dispositivo, con el único fin de mejorar la calidad de las guías peatonales sin identificar a ningún usuario.',
                  FR: 'Ce site peut analyser des statistiques agrégées et anonymes sur la fréquentation, les stations les plus consultées et le type d’appareil, uniquement afin d’améliorer la qualité de nos guides d’accessibilité sans identifier les visiteurs.',
                })}
              </p>
            </div>

            <div>
              <h2 className="font-extrabold text-slate-900 text-sm sm:text-base mb-1.5 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#8EA85E]"></span>
                <span>
                  {pickLang(language, {
                    KR: '4. Google 및 제3자 맞춤형 광고 쿠키 사용·거부(Opt-out) 안내',
                    EN: '4. Google & Third-Party Advertising Cookies and Opt-Out',
                    JA: '4. Googleおよび第三者配信事業者の広告Cookie使用とオプトアウト',
                    ZH_TW: '4. Google 及第三方廣告 Cookie 使用與停用（Opt-out）說明',
                    ZH_CN: '4. Google 及第三方广告 Cookie 使用与停用（Opt-out）说明',
                    ES: '4. Uso de Cookies Publicitarias de Google y Terceros (Opt-out)',
                    FR: '4. Cookies Publicitaires de Google et de Tiers & Désactivation (Opt-out)',
                  })}
                </span>
              </h2>
              <div className="pl-3 sm:pl-3.5 space-y-2 text-slate-600 font-medium">
                <p>
                  {pickLang(language, {
                    KR: '1) 본 서비스는 공익적인 무료 무장애 이동 데이터 유지 및 서버 운영을 위해 Google 애드센스(Google AdSense) 등 제3자 광고 서비스를 게재합니다.',
                    EN: '1) To sustain free barrier-free field audits and server operations, this website displays advertisements provided by Google AdSense and third-party advertising networks.',
                    JA: '1) 無料の現地バリアフリー調査およびサービス運営を維持するため、当サイトではGoogle AdSenseなどの第三者配信広告を掲載しています。',
                    ZH_TW: '1) 為維持免費實地無障礙勘查與伺服器營運，本網站刊登由 Google AdSense 等第三方廣告服務提供之廣告。',
                    ZH_CN: '1) 为维持免费实地无障碍勘查与服务器运营，本网站刊登由 Google AdSense 等第三方广告服务提供的广告。',
                    ES: '1) Para mantener de forma gratuita las auditorías de accesibilidad y el servidor, este sitio muestra anuncios mediante Google AdSense y proveedores externos.',
                    FR: '1) Afin de financer gratuitement les relevés d’accessibilité sur le terrain et l’hébergement, ce site diffuse des annonces via Google AdSense et des partenaires tiers.',
                  })}
                </p>
                <p>
                  {pickLang(language, {
                    KR: '2) Google 및 기타 제3자 광고업체(Third-party vendors)는 이용자의 본 사이트 또는 다른 웹사이트 이전 방문 기록을 바탕으로 광고를 제공하기 위해 쿠키(Cookie)를 사용할 수 있습니다.',
                    EN: '2) Third-party vendors, including Google, use cookies to serve ads based on a user’s prior visits to this website or other websites.',
                    JA: '2) Googleを含む第三者配信事業者は、ユーザーの当サイトまたは他のウェブサイトへの過去のアクセス情報に基づいて広告を配信するためにCookieを使用することがあります。',
                    ZH_TW: '2) 包含 Google 在內的第三方廣告供應商，可能會使用 Cookie，根據使用者先前造訪本網站或其他網站的紀錄來放送廣告。',
                    ZH_CN: '2) 包括 Google 在内的第三方广告供应商可能会使用 Cookie，根据用户此前访问本网站或其他网站的记录来投放广告。',
                    ES: '2) Los proveedores externos, incluido Google, utilizan cookies para mostrar anuncios basados en las visitas anteriores del usuario a este sitio web o a otros sitios web.',
                    FR: '2) Les fournisseurs tiers, y compris Google, utilisent des cookies pour diffuser des annonces en fonction des visites antérieures des utilisateurs sur ce site ou sur d’autres sites Web.',
                  })}
                </p>
                <p>
                  {pickLang(language, {
                    KR: '3) Google은 광고 쿠키를 사용함으로써 Google 및 파트너가 이용자의 본 사이트 및 인터넷상의 다른 사이트 방문 기록을 토대로 맞춤형 광고를 게재할 수 있습니다. 이용자는 Google 광고 설정에서 개인 맞춤형 광고를 해제할 수 있으며, 제3자 광고업체의 맞춤형 광고 쿠키는 www.aboutads.info 에서 관리·차단할 수 있습니다. (유럽경제지역(EEA)·영국·스위스 방문자의 경우 Google 인증 동의 관리 기준에 따라 동의 없이는 개인 맞춤형 광고 쿠키가 적용되지 않습니다.)',
                    EN: '3) Google’s use of advertising cookies enables it and its partners to serve ads to users based on their visit to this site and/or other sites on the Internet. Users may opt out of personalized advertising by visiting Google Ads Settings, and may also opt out of third-party vendors’ use of cookies for personalized advertising by visiting www.aboutads.info. (For visitors in the EEA, UK, and Switzerland, personalized advertising cookies are only activated in accordance with Google-certified consent management standards.)',
                    JA: '3) Googleが広告Cookieを使用することにより、Googleおよびそのパートナーは当サイトや他のサイトへのアクセス情報に基づくパーソナライズド広告を表示できます。ユーザーは「Google 広告設定」でパーソナライズド広告を無効にできるほか、www.aboutads.info にアクセスして第三者配信事業者のCookieを無効にできます。（EEA・英国・スイスの訪問者にはGoogle認定CMP基準に基づく同意なしにパーソナライズド広告Cookieは適用されません。）',
                    ZH_TW: '3) Google 使用廣告 Cookie 可讓 Google 及其合作夥伴根據使用者造訪本網站及網際網路上其他網站的紀錄放送個人化廣告。使用者可前往「Google 廣告設定」停用個人化廣告，亦可造訪 www.aboutads.info 管理或停用部分第三方廣告供應商的 Cookie。（針對歐洲經濟區 EEA、英國與瑞士訪客，未經 Google 認證同意管理機制授權不會啟用個人化廣告 Cookie。）',
                    ZH_CN: '3) Google 使用广告 Cookie 可使 Google 及其合作伙伴根据用户访问本网站及互联网上其他网站的记录投放个性化广告。用户可前往“Google 广告设置”停用个性化广告，也可访问 www.aboutads.info 管理或停用第三方广告供应商的 Cookie。（针对欧洲经济区 EEA、英国与瑞士访客，未经 Google 认证同意管理机制授权不会启用个性化广告 Cookie。）',
                    ES: '3) El uso de cookies publicitarias por parte de Google permite a Google y a sus socios mostrar anuncios basados en las visitas a este sitio y a otros sitios de Internet. Los usuarios pueden inhabilitar la publicidad personalizada en Configuración de Anuncios de Google o gestionar las cookies de terceros en www.aboutads.info. (Para visitantes del EEE, Reino Unido y Suiza, las cookies personalizadas se rigen por los estándares CMP certificados por Google.)',
                    FR: '3) L’utilisation des cookies publicitaires par Google lui permet, ainsi qu’à ses partenaires, de diffuser des annonces basées sur la visite de ce site et d’autres sites sur Internet. Vous pouvez désactiver la publicité personnalisée dans les Paramètres des annonces Google ou via www.aboutads.info. (Pour les visiteurs de l’EEE, du Royaume-Uni et de la Suisse, les cookies personnalisés respectent les normes CMP certifiées par Google.)',
                  })}
                </p>
                <ul className="list-disc pl-5 space-y-1.5 font-bold text-blue-600 pt-1">
                  <li>
                    <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer" className="hover:underline inline-flex items-center gap-1">
                      <span>{pickLang(language, { KR: 'Google 광고 설정 (맞춤형 광고 해제)', EN: 'Google Ads Settings (Opt out of Personalized Ads)', JA: 'Google 広告設定（パーソナライズド広告の無効化）', ZH_TW: 'Google 廣告設定（停用個人化廣告）', ZH_CN: 'Google 广告设置（停用个性化广告）', ES: 'Configuración de Anuncios de Google', FR: 'Paramètres des annonces Google' })}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </li>
                  <li>
                    <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer" className="hover:underline inline-flex items-center gap-1">
                      <span>{pickLang(language, { KR: '제3자 광고 쿠키 통합 관리 및 거부 (www.aboutads.info)', EN: 'Third-Party Ad Cookie Opt-Out (www.aboutads.info)', JA: '第三者配信広告Cookieの管理・無効化 (www.aboutads.info)', ZH_TW: '第三方廣告 Cookie 管理與停用 (www.aboutads.info)', ZH_CN: '第三方广告 Cookie 管理与停用 (www.aboutads.info)', ES: 'Gestión de cookies publicitarias de terceros (www.aboutads.info)', FR: 'Gestion des cookies publicitaires tiers (www.aboutads.info)' })}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </li>
                </ul>
              </div>
            </div>

            <div>
              <h2 className="font-extrabold text-slate-900 text-sm sm:text-base mb-1.5 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#8EA85E]"></span>
                <span>{pickLang(language, { KR: '5. 정보 오류 제보 및 문의 데이터 처리 방침', EN: '5. Handling of Inquiries & Feedback', JA: '5. お問い合わせ・情報提供データの取り扱い', ZH_TW: '5. 勘誤回報與聯絡資料處理原則', ZH_CN: '5. 勘误反馈与联系数据处理原则', ES: '5. Tratamiento de Consultas y Correcciones por Correo', FR: '5. Traitement des Demandes de Contact et Signalements' })}</span>
              </h2>
              <p className="font-medium text-slate-600 leading-relaxed pl-3 sm:pl-3.5">
                {pickLang(language, {
                  KR: `이용자가 대표 이메일(${officialEmail})을 통해 정보 오류 제보, 정정 요청, 일반 문의를 전송하는 경우, 수신된 작성 내용 및 이메일 주소는 오직 제보 내용의 현장 검증, 데이터 정정, 문의 답변 목적으로만 한정하여 이용됩니다. 해당 문의 처리 및 검증 목적이 달성된 후에는 수신된 이메일 데이터를 즉시 파기하거나 안전하게 관리합니다.`,
                  EN: `When users submit feedback or inquiries to ${officialEmail}, the provided message and sender email address are used strictly for auditing transit data and replying to user requests, after which they are securely managed or discarded.`,
                  JA: `公式メール（${officialEmail}）宛にお送りいただいた内容およびメールアドレスは、現地確認・データ修正・返信の目的のみに使用され、目的達成後は安全に管理または破棄されます。`,
                  ZH_TW: `當您透過官方信箱（${officialEmail}）寄送回報或詢問時，信件內容與電子郵件地址僅用於現場查核、資料更正與回覆，完成後將安全管理或刪除。`,
                  ZH_CN: `当您通过官方邮箱（${officialEmail}）发送反馈或咨询时，邮件内容与电子邮箱地址仅用于现场核实、数据更正与回复，完成后将安全管理或删除。`,
                  ES: `Cuando envías sugerencias, avisos de mantenimiento o consultas a nuestro correo oficial (${officialEmail}), el mensaje y tu dirección de correo electrónico se utilizan exclusivamente para verificar los datos de accesibilidad y responder a tu solicitud, tras lo cual se gestionan de forma segura o se eliminan.`,
                  FR: `Lorsque vous envoyez un signalement ou une question à notre adresse officielle (${officialEmail}), votre message et votre adresse e-mail sont utilisés exclusivement pour vérifier les informations de terrain et vous répondre, puis sont gérés de manière sécurisée ou supprimés une fois la demande traitée.`,
                })}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* PAGE 4: 이용약관 (Terms of Service) */}
      {activeSubTab === 'terms' && (
        <div className="space-y-6 animate-fade-in text-left pt-1 sm:pt-2 text-xs sm:text-sm text-slate-700 leading-relaxed">
          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <FileText className="w-5 h-5 sm:w-6 sm:h-6 text-[#8EA85E] shrink-0" />
              <span>{pickLang(language, { KR: '서비스 이용약관 및 면책사항', EN: 'Terms of Service & Disclaimer', JA: '利用規約および免責事項', ZH_TW: '服務條款與免責聲明', ZH_CN: '服务条款与免责声明', ES: 'Términos de Uso y Aviso de Responsabilidad', FR: 'Conditions d’Utilisation et Clause de Non-Responsabilité' })}</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium">
              {pickLang(language, {
                KR: '실시간 시설 변동 가능성, 안전 가이드라인 및 면책 기준',
                EN: 'Facility variability, safety guidelines, and limitation of liability.',
                JA: '施設のリアルタイム変動の可能性、安全ガイドラインおよび免責基準',
                ZH_TW: '設施即時變動可能性、安全指引與免責基準',
                ZH_CN: '设施实时变动可能性、安全指引与免责基准',
                ES: 'Variabilidad del estado de las instalaciones, pautas de seguridad y alcance de responsabilidad.',
                FR: 'Variabilité de l’état des équipements, consignes de sécurité et limitation de responsabilité.',
              })}
            </p>
          </div>

          <div className="text-xs sm:text-sm font-medium text-slate-700 leading-relaxed border-l-2 border-[#8EA85E] pl-3 sm:pl-4 py-1">
            {pickLang(language, {
              KR: '본 서비스는 부산 지하철 이용자의 편의를 돕기 위한 보행 가이드 플랫폼입니다. 이동 시 현장의 실시간 안내 표지판과 안전 규정을 항상 최우선으로 준수해 주시기 바랍니다.',
              EN: 'Stepless is an informational pedestrian guide. Please prioritize on-site transit station signs, staff directions, and local street safety regulations at all times.',
              JA: '当サービスは釜山地下鉄利用者の利便性を支援する歩行ガイドです。移動時は現地の案内標識や駅係員の指示、安全規則を常に最優先してください。',
              ZH_TW: '本服務為協助釜山地鐵旅客之步行指南平台。移動時請務必優先遵守現場即時指示牌、站務人員引導與安全規定。',
              ZH_CN: '本服务为协助釜山地铁旅客的步行指南平台。出行时请务必优先遵守现场实时指示牌、站务人员引导与安全规定。',
              ES: 'Stepless es una guía informativa para peatones y viajeros. Durante tu desplazamiento, prioriza siempre la señalización oficial de la estación, las indicaciones del personal y las normas de seguridad vial.',
              FR: 'Stepless est un guide piéton à caractère informatif. Lors de vos déplacements, veuillez toujours suivre en priorité la signalétique officielle des stations, les consignes du personnel et les règles de sécurité.',
            })}
          </div>

          <div className="space-y-5 pt-2 border-t border-slate-200/80">
            <div>
              <h2 className="font-extrabold text-slate-900 text-sm sm:text-base mb-1.5 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#8EA85E]"></span>
                <span>{pickLang(language, { KR: '제 1 조 (목적)', EN: 'Article 1 (Purpose)', JA: '第1条（目的）', ZH_TW: '第 1 條（目的）', ZH_CN: '第 1 条（目的）', ES: 'Artículo 1 (Objeto del Servicio)', FR: 'Article 1 (Objet du Service)' })}</span>
              </h2>
              <p className="font-medium text-slate-600 leading-relaxed pl-3 sm:pl-3.5">
                {pickLang(language, {
                  KR: '본 약관은 Stepless(이하 "서비스")가 제공하는 부산 지하철 배리어프리, 엘리베이터 위치, 출구 안내 및 관련 정보 서비스의 이용 조건과 절차, 이용자의 주의사항을 규정함을 목적으로 합니다.',
                  EN: 'These Terms govern the use of the Stepless barrier-free transit navigation and accessibility guide for Busan metro stations and tourist itineraries.',
                  JA: '本規約は、Steplessが提供する釜山地下鉄バリアフリー案内、エレベーター位置、出口情報および関連サービスの利用条件と注意事項を定めるものです。',
                  ZH_TW: '本條款旨在規範使用 Stepless 所提供之釜山地鐵無障礙動線、電梯位置、出口指南及相關旅遊資訊服務之條件與注意事項。',
                  ZH_CN: '本条款旨在规范使用 Stepless 所提供的釜山地铁无障碍动线、直梯位置、出口指南及相关旅游信息服务的条件与注意事项。',
                  ES: 'Los presentes Términos regulan el uso de las guías de accesibilidad, ubicación de ascensores del metro de Busan e itinerarios sin escalones ofrecidos por Stepless.',
                  FR: 'Les présentes conditions régissent l’utilisation des guides d’accessibilité, de localisation des ascenseurs du métro de Busan et d’itinéraires sans marche proposés par Stepless.',
                })}
              </p>
            </div>

            <div>
              <h2 className="font-extrabold text-slate-900 text-sm sm:text-base mb-1.5 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#8EA85E]"></span>
                <span>{pickLang(language, { KR: '제 2 조 (실시간 시설 변동 가능성 및 정보의 한계)', EN: 'Article 2 (Facility Variability & Disclaimer)', JA: '第2条（施設の変動可能性および免責事項）', ZH_TW: '第 2 條（設施即時變動與免責聲明）', ZH_CN: '第 2 条（设施实时变动与免责声明）', ES: 'Artículo 2 (Mantenimiento de Instalaciones y Exención de Responsabilidad)', FR: 'Article 2 (Maintenance des Équipements et Clause de Non-Responsabilité)' })}</span>
              </h2>
              <div className="space-y-2 font-medium text-slate-600 leading-relaxed pl-3 sm:pl-3.5">
                <p>
                  {pickLang(language, {
                    KR: '1. 본 서비스에서 제공하는 승강기(엘리베이터 및 에스컬레이터) 위치, 출구 번호, 휠체어 리프트 및 노선 가이드는 현장 조사, 공식 공공데이터 및 이용자 제보를 바탕으로 정기 수집·검증됩니다.',
                    EN: '1. Station elevator locations, exit numbers, and barrier-free routes are compiled via physical site audits, public open data, and verified user feedback.',
                    JA: '1. 当サービスが提供するエレベーター・エスカレーター位置や出口案内は、現地調査・公共データ・利用者からの情報提供に基づき定期的に検証されています。',
                    ZH_TW: '1. 本服務提供之電梯、電扶梯位置與出口指南，係透過實地勘查、官方開放資料與使用者回報定期收集與驗證。',
                    ZH_CN: '1. 本服务提供的直梯、扶梯位置与出口指南，均通过实地勘查、官方开放数据与用户反馈定期收集与验证。',
                    ES: '1. Las ubicaciones de ascensores, números de salida y rutas sin escalones se recopilan y verifican periódicamente mediante inspecciones presenciales, datos públicos oficiales y avisos de viajeros.',
                    FR: '1. Les emplacements des ascenseurs, numéros de sortie et itinéraires sans marche sont régulièrement vérifiés grâce à nos relevés sur le terrain, aux données publiques officielles et aux retours des voyageurs.',
                  })}
                </p>
                <p>
                  {pickLang(language, {
                    KR: '2. 실시간 변동성 안내: 부산교통공사, 한국철도공사 등 역사를 관리하는 기관의 긴급 시설 점검, 갑작스러운 기계 고장, 보수 공사, 기상 악화, 임시 출구 통제 등에 의해 현장의 실시간 시설 상태와 서비스 안내 내용 간 일시적 불일치가 발생할 수 있습니다.',
                    EN: '2. Unannounced maintenance, sudden machinery failure, construction, or bad weather managed by transit authorities may cause temporary discrepancies.',
                    JA: '2. 鉄道運営機関による緊急点検や突発的な故障、改修工事、悪天候等により、現地のリアルタイム状況と案内内容に一時的な差異が生じる場合があります。',
                    ZH_TW: '2. 因營運機構之緊急檢修、突發故障、施工或天候因素，現場即時狀況可能與指南內容產生暫時性差異，敬請作為出行參考。',
                    ZH_CN: '2. 因运营机构的紧急检修、突发故障、施工或天气因素，现场实时状况可能与指南内容产生暂时性差异，敬请作为出行参考。',
                    ES: '2. Debido a inspecciones de emergencia, averías imprevistas, obras o condiciones meteorológicas gestionadas por los operadores ferroviarios, pueden producirse diferencias temporales con el estado en tiempo real.',
                    FR: '2. En raison d’inspections imprévues, de pannes techniques, de travaux ou d’intempéries gérés par les opérateurs de transport, des écarts temporaires avec l’état réel sur place peuvent survenir.',
                  })}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PAGE 5: 데이터 출처 (Data Sources) */}
      {activeSubTab === 'data-source' && (
        <div className="space-y-6 animate-fade-in text-left pt-1 sm:pt-2">
          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <Database className="w-5 h-5 sm:w-6 sm:h-6 text-[#8EA85E] shrink-0" />
              <span>{pickLang(language, { KR: '데이터 출처', EN: 'Data Sources', JA: 'データ出典', ZH_TW: '資料來源', ZH_CN: '数据来源', ES: 'Fuentes de Datos', FR: 'Sources des Données' })}</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium">
              {pickLang(language, {
                KR: '공식 지도, 공공데이터 및 대중교통 데이터 출처 명시',
                EN: 'Official transit authorities and open government data credentials.',
                JA: '公式マップ、公共データおよび公共交通データの出典明記',
                ZH_TW: '官方地圖、開放資料與大眾運輸資料來源說明',
                ZH_CN: '官方地图、开放数据与公共交通数据来源说明',
                ES: 'Fuentes oficiales de mapas, transporte público y datos abiertos verificados.',
                FR: 'Références officielles des cartes, opérateurs de transport public et données ouvertes.',
              })}
            </p>
          </div>

          <div className="space-y-4 pt-2 border-t border-slate-200/80">
            <h2 className="font-bold text-slate-900 text-sm sm:text-base">
              {pickLang(language, { KR: '공식 연계 데이터 제공처', EN: 'Official Data Providers', JA: '公式連携データ提供元', ZH_TW: '官方串聯資料提供機構', ZH_CN: '官方关联数据提供机构', ES: 'Proveedores Oficiales de Datos', FR: 'Fournisseurs Officiels de Données' })}
            </h2>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
              <div className="space-y-1 border-l-2 border-[#8EA85E]/40 pl-3.5">
                <div className="font-bold text-slate-900 flex items-center gap-1.5 text-sm sm:text-base">
                  <span>{pickLang(language, { KR: '네이버지도 · 구글맵', EN: 'Naver Map & Google Maps', JA: 'NAVERマップ・Googleマップ', ZH_TW: 'Naver Map ＆ Google Maps', ZH_CN: 'Naver Map ＆ Google Maps', ES: 'Naver Map y Google Maps', FR: 'Naver Map et Google Maps' })}</span>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                </div>
                <p className="text-slate-500 text-xs font-medium">
                  {pickLang(language, { KR: '실시간 위치 및 역별 공식 출처 연계', EN: 'Real-time location & exit reference', JA: 'リアルタイム位置および駅別公式マップ連携', ZH_TW: '即時位置與各站官方出口地圖串聯', ZH_CN: '实时位置与各站官方出口地图关联', ES: 'Coordenadas precisas y conexión de rutas de transporte en tiempo real.', FR: 'Coordonnées précises et itinéraires de transport en temps réel.' })}
                </p>
              </div>

              <div className="space-y-1 border-l-2 border-[#8EA85E]/40 pl-3.5">
                <div className="font-bold text-slate-900 flex items-center gap-1.5 text-sm sm:text-base">
                  <span>{pickLang(language, { KR: '부산교통공사 (Humetro)', EN: 'Busan Transportation Corp.', JA: '釜山交通公社 (Humetro)', ZH_TW: '釜山交通公社 (Humetro)', ZH_CN: '釜山交通公社 (Humetro)', ES: 'Corporación de Transporte de Busan', FR: 'Busan Transportation Corp. (Humetro)' })}</span>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                </div>
                <p className="text-slate-500 text-xs font-medium">
                  {pickLang(language, { KR: '도시철도 역 구조도 및 출구 규격', EN: 'Subway blueprints & exit specifications', JA: '都市鉄道駅構内図および出口・昇降機情報', ZH_TW: '都市鐵道車站結構圖與出口升降設備規格', ZH_CN: '城市铁道车站结构图与出口升降设备规格', ES: 'Planos oficiales de estaciones, ascensores, escaleras mecánicas y baños accesibles.', FR: 'Plans officiels des stations, ascenseurs, escalators et toilettes accessibles.' })}
                </p>
              </div>

              <div className="space-y-1 border-l-2 border-[#8EA85E]/40 pl-3.5">
                <div className="font-bold text-slate-900 flex items-center gap-1.5 text-sm sm:text-base">
                  <span>{pickLang(language, { KR: '공공데이터포털 · 열린관광', EN: 'Public Open Data Portal', JA: '公共データポータル・バリアフリー観光', ZH_TW: '公共資料入口網・無障礙觀光', ZH_CN: '公共数据门户・无障碍旅游', ES: 'Portal de Datos Abiertos y Turismo Accesible', FR: 'Portail Open Data et Tourisme Accessible' })}</span>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                </div>
                <p className="text-slate-500 text-xs font-medium">
                  {pickLang(language, { KR: '전국 도시철도 승강기 및 무장애 관광 정보', EN: 'National transit elevator & barrier-free tourism datasets', JA: '都市鉄道昇降機およびバリアフリー観光オープンデータ', ZH_TW: '城市鐵道升降機與無障礙旅遊開放資料', ZH_CN: '城市铁道升降机与无障碍旅游开放数据', ES: 'Datos abiertos nacionales sobre ascensores urbanos y puntos turísticos sin barreras.', FR: 'Données publiques ouvertes sur les équipements sans obstacle et sites touristiques accessibles.' })}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default SiteIntroductionView;
