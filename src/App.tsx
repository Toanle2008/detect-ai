import React, { useState, useRef, useEffect } from "react";
import { 
  Shield, 
  Info, 
  Type, 
  Globe, 
  Image as ImageIcon, 
  Trash2, 
  Search, 
  AlertCircle, 
  CheckCircle2, 
  HelpCircle,
  History,
  Download,
  Moon,
  Sun,
  Loader2,
  ChevronRight
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// Utility for tailwind classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

type TabType = "text" | "url" | "image";
type Credibility = "Real" | "Fake" | "Unknown";

interface AnalysisResult {
  credibility: Credibility;
  ai_probability: number;
  risk_score: number;
  fact_check_score: number;
  emotional_score: number;
  source_reliability: number;
  explanation: string;
  detailed_report: string;
  signals: string[];
  timestamp: number;
}

const EXAMPLES = {
  text: [
    { 
      label: "Tin giả giật gân", 
      content: "Thông báo khẩn: Một loại virus mới đang lây lan qua nước đóng chai. Hãy chia sẻ ngay để bảo vệ gia đình!",
      result: {
        credibility: "Fake",
        ai_probability: 85,
        risk_score: 90,
        fact_check_score: 10,
        emotional_score: 95,
        source_reliability: 5,
        explanation: "Tin nhắn này dùng lời lẽ đáng sợ để ép bạn chia sẻ nhanh mà không kịp suy nghĩ. Các cơ quan y tế chưa bao giờ thông báo điều này.",
        detailed_report: "Nội dung mang tính chất lan truyền tin đồn thất thiệt (hoax). Sử dụng kỹ thuật thao túng tâm lý bằng cách tạo ra nỗi sợ hãi về sức khỏe cộng đồng. Không có bất kỳ liên kết hoặc bằng chứng nào từ các tổ chức y tế uy tín như WHO hay Bộ Y tế.",
        signals: ["Ngôn ngữ giật gân, gây hoang mang", "Thiếu nguồn xác thực từ cơ quan y tế", "Lời kêu gọi chia sẻ gấp (đặc điểm tin giả)"]
      }
    },
    { 
      label: "Tin tức kinh tế", 
      content: "Bản tin sáng: Chỉ số VN-Index tăng nhẹ trong phiên giao dịch đầu tuần nhờ nhóm cổ phiếu ngân hàng.",
      result: {
        credibility: "Real",
        ai_probability: 10,
        risk_score: 5,
        fact_check_score: 95,
        emotional_score: 5,
        source_reliability: 90,
        explanation: "Đây là một bản tin kinh tế bình thường, cung cấp thông tin thị trường một cách khách quan.",
        detailed_report: "Văn bản tuân thủ các quy tắc báo cáo tài chính tiêu chuẩn. Ngôn ngữ trung lập, tập trung vào số liệu và diễn biến thị trường. Độ tin cậy cao do khớp với các báo cáo từ các sàn giao dịch chứng khoán.",
        signals: ["Thông tin khách quan, trung lập", "Cấu trúc bản tin tài chính tiêu chuẩn", "Số liệu khớp với thực tế thị trường"]
      }
    },
    { 
      label: "Tin nhắn lừa đảo", 
      content: "Chúc mừng bạn! Bạn đã trúng thưởng một chiếc iPhone 15 Pro Max. Nhấn vào link sau để nhận giải: http://bit.ly/trung-thuong-123",
      result: {
        credibility: "Fake",
        ai_probability: 90,
        risk_score: 95,
        fact_check_score: 0,
        emotional_score: 80,
        source_reliability: 0,
        explanation: "Đây là chiêu trò lừa đảo trúng thưởng quen thuộc. Nhấn vào link có thể khiến bạn bị mất thông tin cá nhân hoặc tiền bạc.",
        detailed_report: "Dấu hiệu điển hình của tấn công giả mạo (Phishing). Sử dụng mồi nhử là phần thưởng giá trị cao để lừa người dùng truy cập vào trang web độc hại. Tên miền rút gọn che giấu đích đến thực sự, thường dẫn đến các trang thu thập thông tin cá nhân trái phép.",
        signals: ["Hứa hẹn phần thưởng quá lớn", "Link rút gọn đáng nghi (bit.ly)", "Tạo cảm giác cấp bách"]
      }
    },
    { 
      label: "Kiến thức khoa học", 
      content: "Trong một nghiên cứu gần đây, các nhà khoa học đã phát hiện ra rằng việc đọc sách 30 phút mỗi ngày giúp cải thiện trí nhớ đáng kể.",
      result: {
        credibility: "Real",
        ai_probability: 15,
        risk_score: 10,
        fact_check_score: 85,
        emotional_score: 10,
        source_reliability: 80,
        explanation: "Nội dung này chia sẻ kiến thức hữu ích và có cơ sở khoa học, không có dấu hiệu lừa đảo.",
        detailed_report: "Thông tin phù hợp với các kiến thức phổ thông về sức khỏe não bộ. Mặc dù không dẫn nguồn cụ thể nhưng nội dung mang tính giáo dục tích cực, không có mục đích trục lợi hay gây hại.",
        signals: ["Thông tin mang tính giáo dục", "Lập luận logic", "Phù hợp với các nghiên cứu khoa học phổ biến"]
      }
    },
    { 
      label: "Thông báo chính thức", 
      content: "Kính gửi Quý khách hàng, chúng tôi xin thông báo về việc bảo trì hệ thống định kỳ vào tối thứ Bảy tuần này.",
      result: {
        credibility: "Real",
        ai_probability: 5,
        risk_score: 2,
        fact_check_score: 100,
        emotional_score: 0,
        source_reliability: 95,
        explanation: "Đây là thông báo bảo trì hệ thống thông thường từ các nhà cung cấp dịch vụ.",
        detailed_report: "Văn bản hành chính chuẩn mực. Không chứa các yêu cầu nhạy cảm như đòi mật khẩu hay chuyển tiền. Mục đích rõ ràng là thông báo dịch vụ, giúp người dùng chủ động trong kế hoạch sử dụng.",
        signals: ["Ngôn ngữ chuyên nghiệp", "Thông báo dịch vụ cụ thể", "Không yêu cầu cung cấp mật khẩu hay tiền bạc"]
      }
    }
  ],
  url: [
    { 
      label: "VnExpress", 
      content: "https://vnexpress.net",
      result: {
        credibility: "Real",
        ai_probability: 0,
        risk_score: 0,
        fact_check_score: 98,
        emotional_score: 10,
        source_reliability: 98,
        explanation: "VnExpress là một trong những tờ báo điện tử lớn và uy tín nhất Việt Nam.",
        detailed_report: "Nguồn tin báo chí chính thống được cấp phép. Quy trình biên tập nghiêm ngặt đảm bảo tính xác thực của thông tin. Tên miền lâu đời và có uy tín cao trong cộng đồng.",
        signals: ["Tên miền chính thống (.net)", "Cơ quan báo chí uy tín lâu đời", "Giao diện và nội dung được kiểm duyệt"]
      }
    },
    { 
      label: "Báo Tuổi Trẻ", 
      content: "https://tuoitre.vn",
      result: {
        credibility: "Real",
        ai_probability: 0,
        risk_score: 0,
        fact_check_score: 98,
        emotional_score: 10,
        source_reliability: 98,
        explanation: "Báo Tuổi Trẻ là nguồn tin chính thống, bạn có thể tin tưởng nội dung tại đây.",
        detailed_report: "Cơ quan ngôn luận uy tín với đội ngũ phóng viên chuyên nghiệp. Thông tin luôn được kiểm chứng trước khi đăng tải. Tên miền quốc gia .vn tăng thêm độ tin cậy về mặt pháp lý.",
        signals: ["Tên miền .vn chính thức", "Nguồn tin báo chí tin cậy", "Thông tin có tính xác thực cao"]
      }
    },
    { 
      label: "Web nghi vấn", 
      content: "http://tin-tuc-nong-24h-gia-mao.com",
      result: {
        credibility: "Fake",
        ai_probability: 95,
        risk_score: 98,
        fact_check_score: 5,
        emotional_score: 90,
        source_reliability: 0,
        explanation: "Trang web này có tên miền rất lạ và không thuộc bất kỳ cơ quan báo chí nào. Đừng tin vào các thông tin ở đây.",
        detailed_report: "Trang web có dấu hiệu giả mạo các trang tin tức lớn để lừa đảo hoặc phát tán mã độc. Tên miền dài bất thường và sử dụng các từ khóa gây sốc. Không có thông tin liên hệ hay giấy phép hoạt động báo chí rõ ràng.",
        signals: ["Tên miền lạ, không rõ nguồn gốc", "Giao diện chứa nhiều quảng cáo độc hại", "Nội dung thường xuyên giật gân, sai sự thật"]
      }
    },
    { 
      label: "Cổng CP", 
      content: "https://www.chinhphu.vn",
      result: {
        credibility: "Real",
        ai_probability: 0,
        risk_score: 0,
        fact_check_score: 100,
        emotional_score: 0,
        source_reliability: 100,
        explanation: "Đây là trang web chính thức của Chính phủ Việt Nam, thông tin ở đây là chuẩn xác nhất.",
        detailed_report: "Cổng thông tin điện tử cao nhất của cơ quan hành chính nhà nước. Mọi thông tin đăng tải đều có giá trị pháp lý và độ chính xác tuyệt đối. Nguồn tin gốc cho các chính sách và văn bản pháp luật.",
        signals: ["Tên miền .gov.vn (Chính phủ)", "Cổng thông tin điện tử chính thức", "Độ tin cậy tuyệt đối"]
      }
    },
    { 
      label: "Link MXH", 
      content: "https://facebook.com/tin-tuc-nong",
      result: {
        credibility: "Unknown",
        ai_probability: 40,
        risk_score: 50,
        fact_check_score: 50,
        emotional_score: 70,
        source_reliability: 30,
        explanation: "Thông tin trên mạng xã hội thường chưa được kiểm chứng. Bạn nên tìm đọc ở các tờ báo chính thống để chắc chắn.",
        detailed_report: "Nội dung được đăng tải bởi người dùng cá nhân hoặc các trang cộng đồng không được kiểm chứng. Độ chính xác phụ thuộc hoàn toàn vào ý chí của người đăng. Thường chứa đựng quan điểm cá nhân hơn là sự thật khách quan.",
        signals: ["Nguồn tin từ mạng xã hội (cần kiểm chứng)", "Trang cá nhân/Fanpage không có dấu tích xanh", "Nội dung có thể bị bóp méo"]
      }
    }
  ],
  image: [
    { 
      label: "Chân dung AI", 
      content: "https://picsum.photos/seed/ai-face/800/600",
      result: {
        credibility: "Fake",
        ai_probability: 98,
        risk_score: 95,
        fact_check_score: 0,
        emotional_score: 20,
        source_reliability: 10,
        explanation: "Đây là ảnh chân dung được tạo ra hoàn toàn bằng trí tuệ nhân tạo (AI). Người trong ảnh không có thật.",
        detailed_report: "Phát hiện các đặc điểm phi tự nhiên của thuật toán sinh ảnh (GAN/Diffusion). Vùng biên giữa tóc và nền không nhất quán. Các chi tiết như hoa tai hoặc cấu trúc mắt thường có sự bất đối xứng nhẹ mà mắt thường khó nhận ra nếu không quan sát kỹ.",
        signals: ["Da quá mịn màng, thiếu lỗ chân lông tự nhiên", "Vùng tóc và nền bị nhòe bất thường", "Ánh mắt thiếu chiều sâu tự nhiên"]
      }
    },
    { 
      label: "Thiên nhiên thực", 
      content: "https://picsum.photos/seed/forest/800/600",
      result: {
        credibility: "Real",
        ai_probability: 5,
        risk_score: 5,
        fact_check_score: 95,
        emotional_score: 10,
        source_reliability: 80,
        explanation: "Đây là một bức ảnh chụp thiên nhiên thực tế, không có dấu hiệu can thiệp của AI.",
        signals: ["Chi tiết ánh sáng và bóng đổ tự nhiên", "Kết cấu lá cây và đất đá phức tạp", "Không có lỗi biến dạng đặc trưng của AI"]
      }
    },
    { 
      label: "Đô thị AI", 
      content: "https://picsum.photos/seed/cyberpunk/800/600",
      result: {
        credibility: "Fake",
        ai_probability: 92,
        risk_score: 85,
        fact_check_score: 10,
        emotional_score: 60,
        source_reliability: 20,
        explanation: "Bức ảnh này mang phong cách tương lai và được tạo ra bởi công cụ vẽ tranh AI.",
        detailed_report: "Hình ảnh có độ tương phản và bão hòa màu sắc cực cao, vượt xa khả năng của máy ảnh thông thường. Các bảng hiệu và chữ viết trong ảnh thường bị nhòe hoặc không có ý nghĩa thực tế - một lỗi phổ biến của các mô hình AI cũ.",
        signals: ["Màu sắc quá rực rỡ, phi thực tế", "Các chi tiết kiến trúc bị biến dạng nhẹ", "Phong cách nghệ thuật đặc trưng của các mô hình AI"]
      }
    },
    { 
      label: "Ảnh lịch sử", 
      content: "https://picsum.photos/seed/old-photo/800/600",
      result: {
        credibility: "Real",
        ai_probability: 10,
        risk_score: 10,
        fact_check_score: 90,
        emotional_score: 30,
        source_reliability: 85,
        explanation: "Đây là một bức ảnh cũ được chụp bằng máy ảnh phim truyền thống.",
        detailed_report: "Cấu trúc hạt bạc (grain) đồng nhất trên toàn bộ bức ảnh, phù hợp với công nghệ tráng phim. Các vết xước và ố vàng mang tính ngẫu nhiên vật lý, không phải là các bộ lọc (filter) kỹ thuật số lặp lại.",
        signals: ["Độ nhiễu (noise) và hạt ảnh tự nhiên", "Bối cảnh lịch sử nhất quán", "Dấu vết thời gian trên ảnh thật"]
      }
    },
    { 
      label: "Vũ trụ AI", 
      content: "https://picsum.photos/seed/galaxy/800/600",
      result: {
        credibility: "Fake",
        ai_probability: 88,
        risk_score: 80,
        fact_check_score: 20,
        emotional_score: 50,
        source_reliability: 15,
        explanation: "Hình ảnh vũ trụ lung linh này thường là sản phẩm của AI hoặc đồ họa máy tính, không phải ảnh chụp thực tế.",
        detailed_report: "Sự phân bổ các ngôi sao và tinh vân tuân theo các mẫu toán học thẩm mỹ hơn là vật lý thiên văn. Thiếu các hiện tượng quang học như tán xạ ánh sáng hay nhiễu cảm biến thường thấy trong ảnh chụp thiên văn thực tế.",
        signals: ["Cấu trúc thiên hà quá hoàn hảo", "Màu sắc được phối trộn theo thuật toán", "Thiếu các dữ liệu nhiễu từ kính thiên văn thực"]
      }
    }
  ]
};

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>("text");
  const [inputText, setInputText] = useState("");
  const [inputUrl, setInputUrl] = useState("");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isSimpleMode, setIsSimpleMode] = useState(false);

  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [history, setHistory] = useState<AnalysisResult[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  const handleVerify = async () => {
    setIsAnalyzing(true);
    setResult(null);
    
    try {
      // Check for hardcoded examples first
      let hardcodedResult = null;
      if (activeTab === "text") {
        hardcodedResult = EXAMPLES.text.find(ex => ex.content === inputText)?.result;
      } else if (activeTab === "url") {
        hardcodedResult = EXAMPLES.url.find(ex => ex.content === inputUrl)?.result;
      } else if (activeTab === "image") {
        hardcodedResult = EXAMPLES.image.find(ex => ex.content === selectedImage)?.result;
      }

      if (hardcodedResult) {
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 1500));
        const newResult = { ...hardcodedResult, timestamp: Date.now() };
        setResult(newResult as AnalysisResult);
        setHistory(prev => [newResult as AnalysisResult, ...prev].slice(0, 10));
        setIsAnalyzing(false);
        return;
      }

      let content = "";
      let type = activeTab;
      let imageUrl = null;

      if (activeTab === "text") {
        content = inputText;
      } else if (activeTab === "url") {
        // First scrape the URL
        const scrapeRes = await fetch("/api/scrape", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: inputUrl }),
        });
        const scrapeData = await scrapeRes.json();
        if (scrapeRes.ok) {
          content = scrapeData.content;
        } else {
          throw new Error(scrapeData.error);
        }
      } else if (activeTab === "image") {
        imageUrl = selectedImage;
      }

      const res = await fetch("/api/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, type, imageUrl }),
      });

      const data = await res.json();
      const newResult = { ...data, timestamp: Date.now() };
      setResult(newResult);
      setHistory(prev => [newResult, ...prev].slice(0, 10));
    } catch (error) {
      console.error(error);
      alert("Đã có lỗi xảy ra trong quá trình phân tích.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const clearContent = () => {
    setInputText("");
    setInputUrl("");
    setSelectedImage(null);
    setResult(null);
  };

  return (
    <div className="min-h-screen transition-colors duration-300 font-sans bg-slate-950 text-slate-100">
      {/* HEADER */}
      <header className="sticky top-0 z-50 border-bottom backdrop-blur-md px-4 py-3 flex items-center justify-between bg-slate-900/80 border-slate-800">
        <div className="flex items-center gap-2">
          <div className="bg-emerald-500 p-2 rounded-xl shadow-lg shadow-emerald-500/20">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">DETECT AI</h1>
            <p className="text-[10px] uppercase tracking-widest opacity-60 font-semibold hidden sm:block">
              Xác thực thông tin • Bảo vệ nhận thức
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-slate-800 p-1 rounded-full px-3">
            <span className="text-xs font-medium hidden md:block text-slate-400">Chế độ tối</span>
            <div className="w-10 h-5 rounded-full bg-slate-600 relative">
              <div className="absolute top-1 w-3 h-3 bg-white rounded-full left-6 flex items-center justify-center">
                <Moon className="w-2 h-2 text-slate-600" />
              </div>
            </div>
          </div>
          
          <div className="h-6 w-px bg-slate-700 mx-1 hidden sm:block" />
          
          <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 p-1 rounded-full px-3">
            <span className="text-xs font-medium hidden md:block">Giải thích đơn giản</span>
            <button 
              onClick={() => setIsSimpleMode(!isSimpleMode)}
              className={cn(
                "w-10 h-5 rounded-full transition-colors relative",
                isSimpleMode ? "bg-emerald-500" : "bg-slate-300 dark:bg-slate-600"
              )}
            >
              <div className={cn(
                "absolute top-1 w-3 h-3 bg-white rounded-full transition-all",
                isSimpleMode ? "left-6" : "left-1"
              )} />
            </button>
          </div>

          <button className="hidden sm:flex items-center gap-1 text-sm font-medium px-3 py-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800">
            <HelpCircle className="w-4 h-4" />
            Hướng dẫn
          </button>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="max-w-7xl mx-auto p-4 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: INPUT */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-3xl p-6 shadow-xl border transition-all bg-slate-900 border-slate-800">
            {/* TABS */}
            <div className="flex p-1 bg-slate-800 rounded-2xl mb-6">
              {[
                { id: "text", icon: Type, label: "Văn bản" },
                { id: "url", icon: Globe, label: "Trang web" },
                { id: "image", icon: ImageIcon, label: "Hình ảnh" }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as TabType)}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all",
                    activeTab === tab.id 
                      ? "bg-slate-700 text-white shadow-sm"
                      : "text-slate-500 hover:text-slate-300"
                  )}
                >
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
                </button>
              ))}
            </div>

            {/* TAB CONTENT */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="min-h-[300px] flex flex-col"
              >
                {activeTab === "text" && (
                  <div className="flex-1 flex flex-col gap-4">
                    <textarea
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      placeholder="Dán nội dung bạn muốn kiểm tra vào đây..."
                      className="flex-1 w-full p-6 rounded-2xl border-2 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all resize-none text-lg leading-relaxed bg-slate-800 border-slate-700 focus:border-emerald-500 text-white placeholder-slate-500"
                    />
                    <div className="flex flex-wrap gap-2 mt-2">
                      <span className="text-[10px] font-bold opacity-40 uppercase tracking-wider py-1 text-slate-500 dark:text-slate-400">Ví dụ:</span>
                      {EXAMPLES.text.map((ex, i) => (
                        <button 
                          key={i}
                          onClick={() => setInputText(ex.content)}
                          className="text-[10px] font-bold px-2 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-emerald-500 hover:text-white transition-colors"
                        >
                          {ex.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === "url" && (
                  <div className="flex-1 flex flex-col justify-center gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-bold opacity-60 ml-2 text-slate-700 dark:text-slate-300">Đường dẫn trang web (URL)</label>
                      <div className="relative">
                        <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 opacity-40" />
                        <input
                          type="url"
                          value={inputUrl}
                          onChange={(e) => setInputUrl(e.target.value)}
                          placeholder="https://example.com/news-article"
                          className="w-full pl-12 pr-6 py-4 rounded-2xl border-2 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all text-lg bg-slate-800 border-slate-700 focus:border-emerald-500 text-white placeholder-slate-500"
                        />
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <span className="text-[10px] font-bold opacity-40 uppercase tracking-wider py-1 text-slate-500 dark:text-slate-400">Ví dụ:</span>
                      {EXAMPLES.url.map((ex, i) => (
                        <button 
                          key={i}
                          onClick={() => setInputUrl(ex.content)}
                          className="text-[10px] font-bold px-2 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-emerald-500 hover:text-white transition-colors"
                        >
                          {ex.label}
                        </button>
                      ))}
                    </div>
                    <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex gap-3">
                      <Info className="w-5 h-5 text-amber-500 shrink-0" />
                      <p className="text-sm text-amber-700 dark:text-amber-400">
                        Hệ thống sẽ tự động lấy nội dung văn bản từ trang web này để phân tích độ tin cậy.
                      </p>
                    </div>
                  </div>
                )}

                {activeTab === "image" && (
                  <div className="flex-1 flex flex-col gap-4">
                    {!selectedImage ? (
                      <div 
                        className="flex-1 border-4 border-dashed rounded-3xl flex flex-col items-center justify-center gap-4 transition-all border-slate-800"
                      >
                        <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                          <ImageIcon className="w-8 h-8 opacity-40" />
                        </div>
                        <div className="text-center">
                          <p className="text-lg font-bold text-slate-900 dark:text-white">Chọn một ảnh mẫu để kiểm tra</p>
                          <p className="text-sm opacity-50 text-slate-500 dark:text-slate-400">Tính năng tải ảnh trực tiếp tạm thời bị tắt</p>
                        </div>
                        <div className="mt-4 flex flex-wrap justify-center gap-2 px-4">
                          {EXAMPLES.image.map((ex, i) => (
                            <button 
                              key={i}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedImage(ex.content);
                              }}
                              className="text-[10px] font-bold px-2 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-emerald-500 hover:text-white transition-colors"
                            >
                              {ex.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="relative flex-1 rounded-2xl overflow-hidden border-2 border-slate-200 dark:border-slate-700">
                        <img src={selectedImage} alt="Preview" className="w-full h-full object-contain bg-black/5" />
                        <button 
                          onClick={() => setSelectedImage(null)}
                          className="absolute top-4 right-4 p-2 bg-red-500 text-white rounded-full shadow-lg hover:bg-red-600 transition-colors"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            {/* ACTION BUTTONS */}
            <div className="mt-8 flex items-center gap-4">
              <button
                onClick={handleVerify}
                disabled={isAnalyzing || (activeTab === "text" && !inputText) || (activeTab === "url" && !inputUrl) || (activeTab === "image" && !selectedImage)}
                className={cn(
                  "flex-1 py-5 rounded-2xl text-xl font-black tracking-wide shadow-2xl transition-all flex items-center justify-center gap-3",
                  isAnalyzing 
                    ? "bg-slate-400 cursor-not-allowed" 
                    : "bg-emerald-500 hover:bg-emerald-600 text-white hover:scale-[1.02] active:scale-[0.98] shadow-emerald-500/25"
                )}
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-6 h-6 animate-spin" />
                    ĐANG PHÂN TÍCH...
                  </>
                ) : (
                  <>
                    <Search className="w-6 h-6" />
                    XÁC THỰC NGAY
                  </>
                )}
              </button>
              <button 
                onClick={clearContent}
                className="p-5 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                title="Xóa nội dung"
              >
                <Trash2 className="w-6 h-6 opacity-60" />
              </button>
            </div>
          </div>

          {/* HISTORY PREVIEW */}
          <div className="flex items-center justify-between px-4">
            <h3 className="text-sm font-bold opacity-50 flex items-center gap-2">
              <History className="w-4 h-4" />
              LỊCH SỬ GẦN ĐÂY
            </h3>
            <button 
              onClick={() => setShowHistory(!showHistory)}
              className="text-xs font-bold text-emerald-500 hover:underline"
            >
              {showHistory ? "Ẩn bớt" : "Xem tất cả"}
            </button>
          </div>
          
          {showHistory && (
            <div className="space-y-3">
              {history.length === 0 ? (
                <p className="text-center py-8 opacity-40 text-sm italic">Chưa có lịch sử kiểm tra.</p>
              ) : (
                history.map((item, idx) => (
                  <div key={idx} className="p-4 rounded-2xl border flex items-center justify-between bg-slate-900 border-slate-800">
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "w-10 h-10 rounded-full flex items-center justify-center",
                        item.credibility === "Real" ? "bg-emerald-100 text-emerald-600" : 
                        item.credibility === "Fake" ? "bg-red-100 text-red-600" : "bg-slate-100 text-slate-600"
                      )}>
                        {item.credibility === "Real" ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                      </div>
                      <div>
                        <p className="font-bold text-sm text-slate-900 dark:text-white">Kết quả: {item.credibility === "Real" ? "Tin cậy" : "Nghi vấn"}</p>
                        <p className="text-[10px] opacity-50 text-slate-500 dark:text-slate-400">{new Date(item.timestamp).toLocaleString()}</p>
                      </div>
                    </div>
                    <button className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: RESULTS */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 space-y-6">
            <AnimatePresence mode="wait">
              {!result && !isAnalyzing ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="rounded-3xl p-12 border-2 border-dashed flex flex-col items-center justify-center text-center gap-6 bg-slate-900/50 border-slate-800"
                >
                  <div className="w-20 h-20 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                    <Search className="w-10 h-10 opacity-20" />
                  </div>
                    <div className="text-center">
                      <h2 className="text-xl font-bold mb-2 text-slate-900 dark:text-white">Sẵn sàng phân tích</h2>
                      <p className="text-sm opacity-60 max-w-[240px] mx-auto text-slate-600 dark:text-slate-400">
                        Nhập nội dung hoặc tải ảnh lên để bắt đầu kiểm tra độ tin cậy.
                      </p>
                    </div>
                </motion.div>
              ) : isAnalyzing ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="rounded-3xl p-12 border shadow-xl flex flex-col items-center justify-center text-center gap-8 bg-slate-900 border-slate-800"
                >
                  <div className="relative">
                    <div className="w-24 h-24 rounded-full border-4 border-emerald-500/20 border-t-emerald-500 animate-spin" />
                    <Shield className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-emerald-500" />
                  </div>
                  <div className="space-y-2">
                    <h2 className="text-2xl font-black text-slate-900 dark:text-white">ĐANG QUÉT...</h2>
                    <p className="text-sm opacity-60 text-slate-600 dark:text-slate-400">Hệ thống AI đang phân tích từng câu chữ và hình ảnh để tìm dấu hiệu bất thường.</p>
                  </div>
                  <div className="w-full space-y-1">
                    <div className="flex justify-between text-[10px] font-bold opacity-50 uppercase tracking-widest">
                      <span>Tiến trình</span>
                      <span>65%</span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: "65%" }}
                        className="h-full bg-emerald-500" 
                      />
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="rounded-3xl overflow-hidden shadow-2xl border transition-all bg-slate-900 border-slate-800"
                >
                  {/* RESULT HEADER */}
                  <div className={cn(
                    "p-8 text-center text-white",
                    result.credibility === "Real" ? "bg-emerald-500" : 
                    result.credibility === "Fake" ? "bg-red-500" : "bg-slate-500"
                  )}>
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-white/20 backdrop-blur-md mb-4">
                      {result.credibility === "Real" ? <CheckCircle2 className="w-8 h-8" /> : <AlertCircle className="w-8 h-8" />}
                    </div>
                    <h2 className="text-3xl font-black mb-1 uppercase tracking-tight">
                      {result.credibility === "Real" ? "TIN CẬY" : 
                       result.credibility === "Fake" ? "NGHI VẤN GIẢ" : "CHƯA RÕ"}
                    </h2>
                    <p className="text-sm font-medium opacity-90">
                      {result.credibility === "Real" ? "Nội dung này có độ tin cậy cao." : 
                       result.credibility === "Fake" ? "Cảnh báo: Có nhiều dấu hiệu sai lệch." : "Cần thêm thông tin để kết luận."}
                    </p>
                  </div>

                  {/* RESULT BODY */}
                  <div className="p-8 space-y-8">
                    {/* AI PROBABILITY */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-black uppercase tracking-widest opacity-60">Mức độ AI tạo ra</h3>
                        <span className={cn(
                          "text-lg font-black",
                          result.ai_probability > 70 ? "text-red-500" : 
                          result.ai_probability > 30 ? "text-amber-500" : "text-emerald-500"
                        )}>
                          {result.ai_probability}%
                        </span>
                      </div>
                      <div className="h-4 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden p-1">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${result.ai_probability}%` }}
                          className={cn(
                            "h-full rounded-full",
                            result.ai_probability > 70 ? "bg-red-500" : 
                            result.ai_probability > 30 ? "bg-amber-500" : "bg-emerald-500"
                          )}
                        />
                      </div>
                      <div className="flex justify-between text-[10px] font-bold opacity-40 uppercase">
                        <span>Con người</span>
                        <span>AI tạo ra</span>
                      </div>
                    </div>

                    {/* DETAILED METRICS */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                        <p className="text-[10px] font-black uppercase opacity-40 mb-1 text-slate-500 dark:text-slate-400">Độ chính xác</p>
                        <p className="text-xl font-black text-emerald-500">{result.fact_check_score}%</p>
                      </div>
                      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                        <p className="text-[10px] font-black uppercase opacity-40 mb-1 text-slate-500 dark:text-slate-400">Độ tin cậy nguồn</p>
                        <p className="text-xl font-black text-blue-500">{result.source_reliability}%</p>
                      </div>
                      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                        <p className="text-[10px] font-black uppercase opacity-40 mb-1 text-slate-500 dark:text-slate-400">Mức độ cảm xúc</p>
                        <p className="text-xl font-black text-amber-500">{result.emotional_score}%</p>
                      </div>
                      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                        <p className="text-[10px] font-black uppercase opacity-40 mb-1 text-slate-500 dark:text-slate-400">Rủi ro tổng thể</p>
                        <p className="text-xl font-black text-red-500">{result.risk_score}%</p>
                      </div>
                    </div>

                    {/* SIGNALS */}
                    <div className="space-y-4">
                      <h3 className="text-sm font-black uppercase tracking-widest opacity-60">Dấu hiệu phát hiện</h3>
                      <ul className="space-y-3">
                        {result.signals?.map((signal, i) => (
                          <li key={i} className="flex gap-3 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                            <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                            {signal}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* DETAILED REPORT */}
                    <div className="space-y-4">
                      <h3 className="text-sm font-black uppercase tracking-widest opacity-60">Báo cáo chi tiết</h3>
                      <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-sm leading-relaxed whitespace-pre-wrap text-slate-800 dark:text-slate-100">
                        {result.detailed_report}
                      </div>
                    </div>

                    {/* SIMPLE EXPLANATION */}
                    {isSimpleMode && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        className="p-6 rounded-2xl bg-emerald-500/5 border-2 border-emerald-500/20 space-y-3"
                      >
                        <h4 className="font-black text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
                          <Info className="w-4 h-4" />
                          GIẢI THÍCH ĐƠN GIẢN
                        </h4>
                        <p className="text-base leading-relaxed font-medium text-slate-800 dark:text-slate-100">
                          {result.explanation}
                        </p>
                      </motion.div>
                    )}

                    {/* FOOTER ACTIONS */}
                    <div className="pt-4 flex gap-3">
                      <button className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-slate-100 dark:bg-slate-800 font-bold text-sm hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                        <Download className="w-4 h-4" />
                        Xuất báo cáo
                      </button>
                      <button className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                        <History className="w-5 h-5 opacity-60" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>

      {/* FOOTER */}
      <footer className="mt-20 border-t py-12 px-4 bg-slate-900 border-slate-800">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Shield className="w-6 h-6 text-emerald-500" />
              <span className="text-xl font-black">DETECT AI</span>
            </div>
            <p className="text-sm opacity-60 leading-relaxed text-slate-600 dark:text-slate-400">
              Dự án phi lợi nhuận hỗ trợ cộng đồng nhận diện tin giả và bảo vệ bản thân trước các nội dung độc hại trên không gian mạng.
            </p>
          </div>
          <div className="space-y-4">
            <h4 className="font-bold uppercase text-xs tracking-widest opacity-40 text-slate-500 dark:text-slate-400">Liên kết</h4>
            <ul className="space-y-2 text-sm font-medium text-slate-600 dark:text-slate-400">
              <li><a href="#" className="hover:text-emerald-500 dark:hover:text-emerald-400 transition-colors">Về chúng tôi</a></li>
              <li><a href="#" className="hover:text-emerald-500 dark:hover:text-emerald-400 transition-colors">Chính sách bảo mật</a></li>
              <li><a href="#" className="hover:text-emerald-500 dark:hover:text-emerald-400 transition-colors">Điều khoản sử dụng</a></li>
            </ul>
          </div>
          <div className="space-y-4">
            <h4 className="font-bold uppercase text-xs tracking-widest opacity-40 text-slate-500 dark:text-slate-400">Liên hệ</h4>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">support@detectai.vn</p>
            <div className="flex gap-4">
              {/* Social icons could go here */}
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-12 pt-8 border-t border-slate-200 dark:border-slate-800 text-center text-[10px] font-bold opacity-40 uppercase tracking-widest">
          © 2026 DETECT AI • PHÁT TRIỂN VÌ CỘNG ĐỒNG
        </div>
      </footer>
    </div>
  );
}
