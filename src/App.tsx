/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Volume2, Trophy, RefreshCcw, Star, Flag, ChevronRight, BookOpen, UserCheck } from 'lucide-react';

// --- Types ---
interface Question {
  cat: string;
  q: string;
  a: string;
  options: string[];
}

interface Mistake {
  q: string;
  a: string;
}

enum Screen {
  Home,
  Quiz,
  Result,
}

// --- Data ---
const QUIZ_DATA: Question[] = [
  // 一、六知
  { cat: "一、六知", q: "少先队的全称是什么？", a: "中国少年先锋队", options: ["中国少年先锋队", "中国少先队", "少年红领巾队"] },
  { cat: "一、六知", q: "少先队建队日是哪一天？", a: "1949 年 10 月 13 日", options: ["1949 年 10 月 1 日", "1949 年 10 月 13 日", "1921 年 7 月 1 日"] },
  { cat: "一、六知", q: "少先队的创立者和领导者是谁？", a: "中国共产党", options: ["学校老师", "中国共产党", "中国共青团"] },
  { cat: "一、六知", q: "受党委托直接领导少先队的是什么组织？", a: "中国共产主义青年团", options: ["中国共产主义青年团", "教育局", "学生会"] },
  { cat: "一、六知", q: "少先队队旗是什么样子的？", a: "五角星加火炬的红旗", options: ["五角星和镰刀的红旗", "五角星加火炬的红旗", "红底黄五星的红旗"] },
  { cat: "一、六知", q: "队旗上的五角星代表什么？", a: "代表中国共产党的领导", options: ["代表我们要努力学习", "代表革命先烈", "代表中国共产党的领导"] },
  { cat: "一、六知", q: "队旗上的火炬象征什么？", a: "象征光明", options: ["象征光明", "象征温暖", "象征力量"] },
  { cat: "一、六知", q: "少先队队徽由什么组成？", a: "五角星、火炬和写有中国少先队的绶带", options: ["五角星、红旗 and 书本", "五角星、火炬和写有中国少先队的绶带", "红领巾和五角星"] },
  { cat: "一、六知", q: "少先队员的标志是什么？", a: "红领巾", options: ["校徽", "红领巾", "队服"] },
  { cat: "一、六知", q: "少先队的作风是什么？", a: "诚实、勇敢、活泼、团结", options: ["诚实、勇敢、活泼、团结", "好好学习，天天向上", "诚实、守信、勤奋、爱国"] },
  // 二、六会
  { cat: "二、六会", q: "敬队礼应该怎样做？", a: "右手五指并拢，高举过头", options: ["左手五指并拢，举到额头", "右手五指并拢，高举过头", "右手放在胸口"] },
  { cat: "二、六会", q: "队礼的含义是什么？", a: "人民的利益高于一切", options: ["人民的利益高于一切", "我是一名少先队员", "为了祖国的明天"] },
  { cat: "二、六会", q: "少先队呼号领呼内容是什么？", a: "准备着，为共产主义事业而奋斗！", options: ["准备着，为共产主义事业而奋斗！", "好好学习，天天向上！", "热爱祖国，热爱人民！"] },
  { cat: "二、六会", q: "呼号时队员怎样回应？", a: "时刻准备着！", options: ["时刻准备着！", "保证完成任务！", "我一定能做到！"] },
  { cat: "二、六会", q: "少先队队歌叫什么名字？", a: "《我们是共产主义接班人》", options: ["《义勇军进行曲》", "《歌唱祖国》", "《我们是共产主义接班人》"] },
  { cat: "二、六会", q: "入队宣誓要面对什么？", a: "队旗宣誓", options: ["国旗宣誓", "队旗宣誓", "老师宣誓"] },
  { cat: "二、六会", q: "写入队申请书要表达什么？", a: "自愿加入少先队，愿意遵守队的纪律", options: ["自己学习成绩很好", "想要一条红领巾", "自愿加入少先队，愿意遵守队的纪律"] },
  { cat: "二、六会", q: "少先队员入队誓词开头第一句是什么？", a: "我是中国少年先锋队队员", options: ["我是中国少年先锋队队员", "我宣誓我自愿加入少先队", "我是祖国的接班人"] },
  // 三、队旗队徽理解拓展
  { cat: "三、拓展理解", q: "队旗的红色底色代表什么？", a: "象征革命胜利", options: ["象征革命胜利", "象征红色心情", "象征团结友爱"] },
  { cat: "三、拓展理解", q: "队徽里的五角星和火炬各代表什么？", a: "五角星代表党的领导，火炬象征光明", options: ["五角星代表学生，火炬代表老师", "五角星代表党的领导，火炬象征光明", "五角星代表祖国，火炬代表未来"] },
  { cat: "三、拓展理解", q: "红领巾有什么含义？", a: "是红旗的一角，由革命先烈鲜血染成", options: ["是优秀的标志，由丝绸做成", "是红旗的一角，由革命先烈鲜血染成", "是少先队的围巾，代表温暖"] },
  // 四、一做
  { cat: "四、一做", q: "入队前要完成的 “一做” 是什么？", a: "为人民做一件好事", options: ["买一套新衣服", "为人民做一件好事", "考出一个好成绩"] },
  { cat: "四、一做", q: "为班级、为集体做好事算不算 “一做”？", a: "算", options: ["算", "不算"] },
  { cat: "四、一做", q: "改正自身小缺点、努力进步算不算入队前的成长？", a: "算", options: ["算", "不算"] }
];

export default function App() {
  const [screen, setScreen] = useState<Screen>(Screen.Home);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [mistakes, setMistakes] = useState<Mistake[]>([]);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [stars, setStars] = useState<{ id: number; tx: number; ty: number }[]>([]);

  const audioCtxRef = useRef<AudioContext | null>(null);

  // Initialize Audio
  const initAudio = () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
  };

  const playTone = (type: 'correct' | 'wrong' | 'click') => {
    initAudio();
    const ctx = audioCtxRef.current;
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'correct') {
      osc.frequency.setValueAtTime(523, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } else if (type === 'wrong') {
      osc.frequency.setValueAtTime(220, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(110, ctx.currentTime + 0.2);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      osc.start();
      osc.stop(ctx.currentTime + 0.2);
    } else if (type === 'click') {
      osc.frequency.setValueAtTime(600, ctx.currentTime);
      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      osc.start();
      osc.stop(ctx.currentTime + 0.05);
    }
  };

  const speak = (text: string) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'zh-CN';
    utterance.rate = 0.95;
    window.speechSynthesis.speak(utterance);
  };

  const startQuiz = () => {
    playTone('click');
    setScreen(Screen.Quiz);
    setCurrentIdx(0);
    setScore(0);
    setMistakes([]);
    setSelectedAnswer(null);
    setFeedback(null);
  };

  const handleAnswer = (option: string) => {
    if (selectedAnswer) return;

    const currentQ = QUIZ_DATA[currentIdx];
    setSelectedAnswer(option);

    if (option === currentQ.a) {
      setScore((s) => s + 1);
      setFeedback("🌟 太棒了！正确！");
      playTone('correct');
      triggerStars();
    } else {
      setMistakes((prev) => [...prev, { q: currentQ.q, a: currentQ.a }]);
      setFeedback("💡 记得这个知识点哦~");
      playTone('wrong');
    }

    setTimeout(() => {
      if (currentIdx < QUIZ_DATA.length - 1) {
        setCurrentIdx((idx) => idx + 1);
        setSelectedAnswer(null);
        setFeedback(null);
      } else {
        setScreen(Screen.Result);
        speak("挑战结束！你做得非常出色。");
      }
    }, 1800);
  };

  const triggerStars = () => {
    const newStars = Array.from({ length: 12 }).map((_, i) => ({
      id: Date.now() + i,
      tx: (Math.random() - 0.5) * 500,
      ty: -(Math.random() * 300 + 100),
    }));
    setStars(newStars);
    setTimeout(() => setStars([]), 1000);
  };

  useEffect(() => {
    if (screen === Screen.Quiz) {
      speak(QUIZ_DATA[currentIdx].q);
    }
  }, [currentIdx, screen]);

  return (
    <div className="min-h-screen bg-[#FEFAE0] flex flex-col items-center justify-center p-0 md:p-8 overflow-hidden font-sans">
      <div className="w-full max-w-5xl bg-white flex flex-col border-[8px] md:border-[12px] border-[#E63946] shadow-[20px_20px_0px_rgba(230,57,70,0.2)] min-h-[600px] md:h-[768px] relative rounded-lg overflow-hidden">
        
        {/* Header */}
        <header className="h-24 w-full flex items-center justify-between px-6 md:px-12 border-b-2 border-dashed border-[#E63946] bg-white z-10">
          <div className="flex items-center gap-4">
            <motion.div 
              animate={{ rotate: [12, -12, 12] }}
              transition={{ repeat: Infinity, duration: 4 }}
              className="w-10 h-10 md:w-12 md:h-12 bg-[#E63946] flex items-center justify-center rounded-lg shadow-md"
            >
              <span className="text-white text-xl md:text-2xl">🚩</span>
            </motion.div>
            <h1 className="text-xl md:text-3xl font-black text-[#283618] tracking-tighter">
              红领巾知识闯关 
              <span className="hidden md:inline text-[#E63946] text-lg font-normal ml-2 italic">Junior Academy</span>
            </h1>
          </div>
          
          <div className="flex items-center gap-4 md:gap-8">
            <div className="hidden sm:block text-right">
              <p className="text-[10px] uppercase tracking-widest text-gray-400 font-bold">STAGE</p>
              <p className="text-lg font-black text-[#FFB703]">
                {screen === Screen.Quiz ? `${String(currentIdx + 1).padStart(2, '0')} / 24` : '-- / 24'}
              </p>
            </div>
            <div className={`w-10 h-10 md:w-12 md:h-12 rounded-full border-4 border-[#FFB703] flex items-center justify-center font-black text-xs md:text-sm bg-white`}>
              {screen === Screen.Quiz ? Math.round((currentIdx / QUIZ_DATA.length) * 100) : 0}%
            </div>
          </div>
        </header>

        <AnimatePresence mode="wait">
          {screen === Screen.Home && (
            <motion.main 
              key="home"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex flex-col items-center justify-center p-8 text-center"
            >
              <motion.div 
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ repeat: Infinity, duration: 3 }}
                className="mb-8"
              >
                <div className="text-8xl md:text-9xl mb-4">🏆</div>
              </motion.div>
              <h2 className="text-4xl md:text-6xl font-black text-[#283618] mb-6 leading-tight">
                准备好成为<br />
                <span className="text-[#E63946]">红领巾达人</span>了吗？
              </h2>
              <p className="max-w-lg text-[#283618] opacity-70 text-lg mb-10 font-medium">
                这是一个属于未来的你的时刻。通过 24 道精选知识题，让我们一起重温少先队的荣光与职责。
              </p>
              <motion.button
                whileHover={{ scale: 1.05, x: -4, y: -4 }}
                whileTap={{ scale: 0.95 }}
                onClick={startQuiz}
                className="bg-[#E63946] text-white py-6 px-12 rounded-2xl text-2xl font-black brutalist-shadow transition-all border-4 border-[#283618]"
              >
                开启挑战之旅
              </motion.button>
            </motion.main>
          )}

          {screen === Screen.Quiz && (
            <motion.main 
              key="quiz"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex flex-col md:flex-row overflow-hidden"
            >
              {/* Sidebar */}
              <aside className="w-full md:w-72 bg-white border-b-2 md:border-b-0 md:border-r-2 border-dashed border-[#E63946] p-6 flex md:flex-col justify-between">
                <div className="md:space-y-8 flex md:flex-col items-center md:items-start justify-between w-full">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.3em] text-[#E63946] font-extrabold mb-1">CATEGORY</p>
                    <h2 className="text-xl md:text-3xl font-black text-[#283618] leading-none">
                      {QUIZ_DATA[currentIdx].cat.split('、')[0]}<br />
                      <span className="text-sm md:text-lg font-bold opacity-40">{QUIZ_DATA[currentIdx].cat.split('、')[1]}</span>
                    </h2>
                  </div>
                  
                  <div className="hidden md:block space-y-4">
                    {["六知", "六会", "拓展理解", "一做"].map((cat, i) => (
                      <div key={i} className={`flex items-center gap-3 text-sm font-black transition-opacity ${QUIZ_DATA[currentIdx].cat.includes(cat) ? 'text-[#E63946] opacity-100' : 'text-gray-300'}`}>
                        <span className={`w-2 h-2 rounded-full ${QUIZ_DATA[currentIdx].cat.includes(cat) ? 'bg-[#E63946]' : 'bg-gray-200'}`}></span>
                        {cat}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="hidden md:block bg-[#FEFAE0] p-4 rounded-xl border-2 border-[#FFB703] brutalist-shadow-sm rotate-1 text-left">
                  <p className="text-[10px] uppercase font-black text-gray-500 mb-1">PRO TIP</p>
                  <p className="text-xs leading-relaxed italic text-[#283618] font-bold">
                    仔细阅读题目，注意干扰项！点击喇叭重听语音。
                  </p>
                </div>
              </aside>

              {/* Main Content Area */}
              <section className="flex-1 p-6 md:p-12 flex flex-col bg-gray-50 relative overflow-y-auto">
                <div className="flex-1 flex flex-col justify-center">
                  <div className="mb-12 relative text-left">
                     <motion.button
                      whileHover={{ scale: 1.1, rotate: -5 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => speak(QUIZ_DATA[currentIdx].q)}
                      className="absolute -left-20 top-0 hidden lg:flex w-14 h-14 bg-white border-4 border-[#283618] rounded-full brutalist-shadow-sm items-center justify-center text-2xl"
                    >
                      📢
                    </motion.button>
                    <h3 className="text-3xl md:text-5xl font-black text-[#283618] leading-tight mb-2">
                       {QUIZ_DATA[currentIdx].q}
                    </h3>
                    <p className="text-[#E63946] font-bold text-base md:text-lg opacity-80 italic">Challenge #{currentIdx + 1}</p>
                  </div>

                  <div className="grid grid-cols-1 gap-5 w-full max-w-2xl">
                    {QUIZ_DATA[currentIdx].options.map((option, idx) => {
                      const isSelected = selectedAnswer === option;
                      const isCorrect = option === QUIZ_DATA[currentIdx].a;
                      const isWrong = isSelected && !isCorrect;

                      return (
                        <motion.button
                          key={idx}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.1 }}
                          whileHover={{ x: selectedAnswer ? 0 : -4, y: selectedAnswer ? 0 : -4 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => handleAnswer(option)}
                          disabled={!!selectedAnswer}
                          className={`
                            group flex items-center justify-between p-5 md:p-6 rounded-2xl border-4 transition-all text-left
                            ${!selectedAnswer ? 'bg-white border-[#283618] brutalist-shadow active:shadow-none' : ''}
                            ${selectedAnswer && isCorrect ? 'bg-[#c7f9cc] border-[#57cc99] shadow-none translate-x-1 translate-y-1' : ''}
                            ${isWrong ? 'bg-[#ffccd5] border-[#ff4d6d] shadow-none translate-x-1 translate-y-1' : ''}
                            ${selectedAnswer && !isSelected && !isCorrect ? 'bg-gray-100 border-gray-200 shadow-none opacity-40' : ''}
                          `}
                        >
                          <div className="flex items-center gap-4 md:gap-6">
                            <span className={`w-8 h-8 md:w-10 md:h-10 flex items-center justify-center font-black rounded-lg text-lg md:text-xl
                              ${!selectedAnswer ? 'bg-[#E63946] text-white shadow-sm' : ''}
                              ${selectedAnswer && isCorrect ? 'bg-[#57cc99] text-white' : ''}
                              ${isWrong ? 'bg-[#ff4d6d] text-white' : ''}
                            `}>
                              {String.fromCharCode(65 + idx)}
                            </span>
                            <span className={`text-lg md:text-2xl font-black ${selectedAnswer && !isSelected && !isCorrect ? 'text-gray-400' : 'text-[#283618]'}`}>
                              {option}
                            </span>
                          </div>
                          <div className={`w-6 h-6 rounded-full border-2 ${selectedAnswer && isCorrect && isSelected ? 'bg-[#57cc99] border-none' : 'border-gray-300'}`}>
                            {selectedAnswer && isCorrect && isSelected && <Star className="w-4 h-4 text-white p-0.5" />}
                          </div>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>

                <footer className="mt-8 md:mt-auto h-12 flex items-center gap-4">
                  <div className="flex-1 h-3 bg-gray-200 rounded-full overflow-hidden border-2 border-[#283618]">
                    <motion.div 
                      className="h-full bg-gradient-to-r from-[#E63946] to-[#FFB703]"
                      initial={{ width: 0 }}
                      animate={{ width: `${(currentIdx / QUIZ_DATA.length) * 100}%` }}
                    />
                  </div>
                  <p className="text-xs md:text-sm font-black text-[#283618] w-32 md:w-40 text-right">
                    PROGRESS: {currentIdx + 1} / 24
                  </p>
                </footer>

                {/* Star Effects */}
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-50">
                  {stars.map((star) => (
                    <motion.div
                      key={star.id}
                      initial={{ opacity: 1, scale: 0 }}
                      animate={{ opacity: 0, scale: 2, x: star.tx, y: star.ty, rotate: 360 }}
                      transition={{ duration: 1, ease: "circOut" }}
                      className="absolute text-5xl"
                    >
                      ⭐
                    </motion.div>
                  ))}
                </div>
              </section>
            </motion.main>
          )}

          {screen === Screen.Result && (
            <motion.main 
              key="result"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="flex-1 flex flex-col items-center justify-center p-8 overflow-y-auto"
            >
               <div className="w-full max-w-2xl bg-white rounded-3xl border-4 border-[#283618] brutalist-shadow p-8 text-center bg-[radial-gradient(#e5e5e5_1px,transparent_1px)] [background-size:20px_20px]">
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  className="mb-6"
                >
                  <Trophy className="w-24 h-24 text-[#FFB703] mx-auto filter drop-shadow-lg" />
                </motion.div>
                
                <h2 className="text-4xl md:text-6xl font-black text-[#283618] mb-4">
                  {score === QUIZ_DATA.length ? '传说级先锋！' : '任务达成！'}
                </h2>
                <div className="inline-block bg-[#E63946] text-white px-8 py-3 rounded-2xl text-2xl font-black mb-8 border-4 border-[#283618] brutalist-shadow-sm">
                  SCORE: {score} / 24
                </div>

                {mistakes.length > 0 && (
                  <div className="text-left mb-8 max-w-lg mx-auto">
                    <div className="flex items-center gap-3 text-[#283618] font-black text-xl mb-4 border-b-4 border-dashed border-[#FFB703] pb-2">
                      <BookOpen className="w-6 h-6" />
                      错题回顾室 Mistakes Room
                    </div>
                    <div className="grid gap-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                      {mistakes.map((m, idx) => (
                        <div key={idx} className="bg-white border-2 border-[#283618] p-4 rounded-xl brutalist-shadow-sm">
                          <p className="text-sm font-black text-gray-500 mb-1 uppercase tracking-tighter">Question {idx + 1}</p>
                          <p className="font-bold text-[#283618] mb-2 leading-tight">{m.q}</p>
                          <div className="flex items-center gap-2 text-[#E63946] font-black">
                            <UserCheck className="w-4 h-4" />
                            正确答案: {m.a}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <motion.button
                  whileHover={{ scale: 1.05, x: -4, y: -4 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={startQuiz}
                  className="bg-[#FFB703] text-[#283618] py-5 px-12 rounded-2xl text-2xl font-black brutalist-shadow border-4 border-[#283618] flex items-center justify-center gap-3 mx-auto"
                >
                  <RefreshCcw className="w-6 h-6" />
                  再次发起挑战
                </motion.button>
              </div>
            </motion.main>
          )}
        </AnimatePresence>

        {/* Decorative Elements */}
        <div className="absolute top-32 right-12 hidden lg:flex flex-col gap-6 pointer-events-none">
          <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 10, ease: "linear" }} className="w-6 h-6 bg-[#FFB703] rotate-45"></motion.div>
          <motion.div animate={{ y: [0, 10, 0] }} transition={{ repeat: Infinity, duration: 3 }} className="text-2xl opacity-40">⭐</motion.div>
          <div className="w-8 h-8 bg-[#57CC99] rounded-full blur-sm opacity-30"></div>
        </div>
      </div>
    </div>
  );
}
