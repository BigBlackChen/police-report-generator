import React, { useState, useEffect } from 'react';
import { FileText, ClipboardCopy, RefreshCw, CheckCircle2 } from 'lucide-react';

/**
 * 警政報告自動生成系統 (Vercel 部署版)
 * 功能：民國紀年轉換、欄位自動合併、行動端一鍵複製優化
 */
function App() {
  // --- 表單狀態管理 ---
  const [unit, setUnit] = useState('偵查隊');
  const [caseType, setCaseType] = useState('');
  const [reportTime, setReportTime] = useState('');
  const [location, setLocation] = useState('');
  const [reportType, setReportType] = useState('初報');
  
  const [personRole, setPersonRole] = useState('嫌疑人');
  const [customPersonRole, setCustomPersonRole] = useState('');
  const [personName, setPersonName] = useState('');
  const [idNumber, setIdNumber] = useState('');
  const [birthDate, setBirthDate] = useState('');
  
  const [summary, setSummary] = useState('');
  const [isSummaryEdited, setIsSummaryEdited] = useState(false);
  
  const [reporterName, setReporterName] = useState('');
  
  // --- UI 狀態 ---
  const [generatedText, setGeneratedText] = useState('');
  const [isCopied, setIsCopied] = useState(false);

  const options = {
    units: ['偵查隊', '覺民所', '民族所', '鼎山所', '陽明所', '鼎金所', '交通分隊'],
    reportTypes: ['初報', '續報', '結報'],
    personRoles: ['嫌疑人', '報案人', '其他']
  };

  // 轉換民國格式
  const formatToMinguo = (dateTimeStr) => {
    if (!dateTimeStr) return '[時間]';
    try {
      const date = new Date(dateTimeStr);
      if (isNaN(date.getTime())) return '[時間錯誤]';
      const minguoYear = date.getFullYear() - 1911;
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      return `${minguoYear}年${month}月${day}日 ${hours}時${minutes}分`;
    } catch (e) {
      return '[時間]';
    }
  };

  // 自動同步摘要開頭
  useEffect(() => {
    if (!isSummaryEdited && (reportTime || location)) {
      const timeStr = formatToMinguo(reportTime);
      const locStr = location ? location : '[地點]';
      setSummary(`(一)、於 ${timeStr} 在 ${locStr} 發生`);
    }
  }, [reportTime, location, isSummaryEdited]);

  const handleGenerate = () => {
    const actualPersonRole = personRole === '其他' && customPersonRole ? customPersonRole : personRole;
    const minguoTime = formatToMinguo(reportTime);

    const lines = [
      `一、單位：${unit}(${reportType})`,
      `二、案類：${caseType || '未填寫'}`,
      `三、報案時間：${minguoTime}`,
      `四、地點：${location || '未填寫'}`,
      `五、身分：${actualPersonRole} ${personName || '未具名'}(${idNumber || '未填身分證'}, ${birthDate || '未填生日'})`,
      `六、案情摘要：\n${summary || '無'}`,
      `七、職 報告人：${reporterName}`
    ];
    setGeneratedText(lines.join('\n'));
    setIsCopied(false);
  };

  // 修復版複製邏輯
  const handleCopy = () => {
    if (!generatedText) return;
    const copyToClipboard = (text) => {
      const textArea = document.createElement("textarea");
      textArea.value = text;
      textArea.style.position = "fixed";
      textArea.style.left = "-9999px";
      textArea.style.top = "0";
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      try {
        const successful = document.execCommand('copy');
        if (successful) {
          setIsCopied(true);
          setTimeout(() => setIsCopied(false), 2000);
        }
      } catch (err) {
        console.error('複製失敗', err);
      }
      document.body.removeChild(textArea);
    };

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(generatedText)
        .then(() => {
          setIsCopied(true);
          setTimeout(() => setIsCopied(false), 2000);
        })
        .catch(() => copyToClipboard(generatedText));
    } else {
      copyToClipboard(generatedText);
    }
  };

  const handleReset = () => {
    setUnit('偵查隊'); setCaseType(''); setReportTime(''); setLocation('');
    setReportType('初報'); setPersonRole('嫌疑人'); setCustomPersonRole('');
    setPersonName(''); setIdNumber(''); setBirthDate(''); setSummary('');
    setIsSummaryEdited(false); setReporterName(''); setGeneratedText('');
  };

  return (
    <div className="min-h-screen bg-slate-100 p-3 md:p-8 font-sans text-slate-800">
      <div className="max-w-6xl mx-auto">
        <header className="mb-6 text-center md:text-left">
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 flex items-center justify-center md:justify-start gap-3">
            <FileText className="w-7 h-7 text-blue-600" />
            警政報告自動生成系統
          </h1>
          <p className="text-slate-500 mt-2 text-sm">行動端優化版：支援一鍵生成與格式複製</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white p-5 md:p-6 rounded-2xl shadow-md border border-slate-200">
            <h2 className="text-lg font-semibold mb-4 pb-3 border-b border-slate-100">案件資訊錄入</h2>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600">單位</label>
                  <select value={unit} onChange={(e) => setUnit(e.target.value)} className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-sm">
                    {options.units.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600">報告類型</label>
                  <select value={reportType} onChange={(e) => setReportType(e.target.value)} className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-sm">
                    {options.reportTypes.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600">案類</label>
                  <input type="text" value={caseType} onChange={(e) => setCaseType(e.target.value)} className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-sm" placeholder="例如：竊盜" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600">報案時間</label>
                  <input type="datetime-local" value={reportTime} onChange={(e) => setReportTime(e.target.value)} className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-sm" />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600">地點</label>
                <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-sm" placeholder="輸入地點" />
              </div>
              <div className="bg-blue-50 p-3 rounded-xl space-y-3 border border-blue-100">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-blue-700">身分</label>
                    <select value={personRole} onChange={(e) => setPersonRole(e.target.value)} className="w-full p-2 bg-white border border-blue-200 rounded-lg text-sm">
                      {options.personRoles.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-blue-700">姓名</label>
                    <input type="text" value={personName} onChange={(e) => setPersonName(e.target.value)} className="w-full p-2 bg-white border border-blue-200 rounded-lg text-sm" placeholder="輸入姓名" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input type="text" value={idNumber} onChange={(e) => setIdNumber(e.target.value)} className="w-full p-2 bg-white border border-blue-200 rounded-lg text-sm uppercase" placeholder="身分證字號" />
                  <input type="text" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} className="w-full p-2 bg-white border border-blue-200 rounded-lg text-sm" placeholder="生日(70.01.01)" />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600">案情摘要</label>
                <textarea value={summary} onChange={(e) => {setSummary(e.target.value); setIsSummaryEdited(true);}} rows={4} className="w-full p-3 bg-slate-50 border border-slate-300 rounded-lg text-sm leading-relaxed" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600">職 報告人</label>
                <input type="text" value={reporterName} onChange={(e) => setReporterName(e.target.value)} className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-sm" placeholder="職稱與姓名" />
              </div>
            </div>
            <div className="mt-6 flex gap-3">
              <button onClick={handleGenerate} className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-bold shadow-lg shadow-blue-200">生成報告</button>
              <button onClick={handleReset} className="p-3 text-slate-600 bg-slate-100 rounded-xl"><RefreshCw className="w-5 h-5" /></button>
            </div>
          </div>
          <div className="lg:col-span-7 flex flex-col h-full">
            <div className="bg-white p-5 md:p-6 rounded-2xl shadow-md border border-slate-200 flex-grow flex flex-col">
              <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-100">
                <h2 className="text-lg font-semibold text-slate-800">報告預覽</h2>
                {generatedText && (
                  <button onClick={handleCopy} className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${isCopied ? 'bg-green-600 text-white' : 'bg-blue-600 text-white'}`}>
                    {isCopied ? <CheckCircle2 className="w-4 h-4" /> : <ClipboardCopy className="w-4 h-4" />}
                    {isCopied ? '已複製' : '一鍵複製'}
                  </button>
                )}
              </div>
              <div className="flex-grow">
                {generatedText ? (
                  <textarea readOnly value={generatedText} className="w-full h-full min-h-[450px] p-4 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 leading-7 resize-none font-mono text-sm md:text-base border-l-4 border-l-blue-400" />
                ) : (
                  <div className="w-full h-full min-h-[450px] border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center text-slate-400 bg-slate-50/50">
                    <p className="text-sm font-medium">請在左側輸入資料後生成報告</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
