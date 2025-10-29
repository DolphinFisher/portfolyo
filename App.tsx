import { ExternalLink, Mail, Linkedin, Github } from 'lucide-react';
import { motion } from 'framer-motion';
import { Card } from './components/ui/card';
import { Badge } from './components/ui/badge';
import ClickSpark from './components/ClickSpark';
import ProfileCard from './components/ProfileCard';
import { useState, useEffect } from 'react';
import heroGif from '/exploding-cat-cat-blowing-up.gif';
import profileGif from '/cat-cats.gif';
import profilePhoto from '/cat-cats.gif';

interface GitHubRepo {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  topics: string[];
  created_at: string;
  updated_at: string;
  stargazers_count: number;
}

export default function App() {
  const [projects, setProjects] = useState<GitHubRepo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchGitHubRepos = async (retryCount = 0, forceRefresh = false) => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Cache kontrolü - localStorage'dan veri al
      const cachedData = localStorage.getItem('github-repos-cache');
      const cacheTimestamp = localStorage.getItem('github-repos-timestamp');
      const now = Date.now();
      const cacheExpiry = 5 * 60 * 1000; // 5 dakika cache
      
      // Cache varsa ve henüz expire olmamışsa ve force refresh değilse cache'den al
      if (!forceRefresh && cachedData && cacheTimestamp && (now - parseInt(cacheTimestamp)) < cacheExpiry) {
        const parsedData = JSON.parse(cachedData);
        setProjects(parsedData);
        setError(null);
        setIsLoading(false);
        return;
      }
      
      const response = await fetch('https://api.github.com/users/DolphinFisher/repos?sort=updated&per_page=100');
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        console.error('GitHub API hatası:', response.status, errorData);
        
        if (response.status === 404) {
          throw new Error('GitHub kullanıcısı bulunamadı. Lütfen username\'i kontrol edin.');
        } else if (response.status === 403) {
          // Rate limit durumunda retry dene
          if (retryCount < 2) {
            console.log(`Rate limit, ${retryCount + 1}. deneme yapılıyor...`);
            setTimeout(() => fetchGitHubRepos(retryCount + 1), 2000 * (retryCount + 1));
            return;
          }
          throw new Error('GitHub API rate limit aşıldı. Cache\'den eski veriler gösteriliyor.');
        } else {
          throw new Error(`GitHub API hatası: ${response.status}`);
        }
      }
      
      const data = await response.json();
      
      if (!Array.isArray(data)) {
        throw new Error('GitHub API\'den beklenmeyen veri formatı');
      }
      
      // En son güncellenenleri önce sırala
      const sortedRepos = data.sort((a: GitHubRepo, b: GitHubRepo) => 
        new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
      );
      
      // Başarılı veriyi cache'le
      localStorage.setItem('github-repos-cache', JSON.stringify(sortedRepos));
      localStorage.setItem('github-repos-timestamp', now.toString());
      
      setProjects(sortedRepos);
      setError(null);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Bir hata oluştu';
      setError(errorMessage);
      console.error('GitHub API hatası:', err);
      
      // Hata durumunda cache'den veri almaya çalış
      const cachedData = localStorage.getItem('github-repos-cache');
      if (cachedData) {
        try {
          const parsedData = JSON.parse(cachedData);
          setProjects(parsedData);
          setError('GitHub API geçici olarak kullanılamıyor. Eski veriler gösteriliyor.');
        } catch {
          setProjects([]);
        }
      } else {
        setProjects([]);
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchGitHubRepos();
  }, []);

  const skills = [
    'HTML', 'CSS', 'TypeScript', 'React', 
    'Tailwind CSS', 'Motion/React'
  ];

  return (
    <ClickSpark
      sparkColor='#f59e0b'
      sparkSize={12}
      sparkRadius={20}
      sparkCount={10}
      duration={500}
    >
      <div className="min-h-screen transition-colors duration-300" style={{ backgroundColor: '#030B12' }}>
      {/* Hero Section with GIF */}
      <section className="relative h-[35vh] overflow-hidden" style={{ backgroundColor: '#1a1515' }}>
        {/* Hero GIF */}
        <img 
          src={heroGif} 
          alt="Hero"
          className="absolute inset-0 w-full h-full object-cover"
        />
        
        {/* Overlay Text with Animation */}
        <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
          <div className="text-center px-6">
            <motion.h1 
              className="text-white"
              style={{ fontFamily: 'cursive', textShadow: '2px 2px 4px rgba(0,0,0,0.5)', fontSize: '3rem' }}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            >
              {"Hoş Geldin!".split('').map((char, index) => (
                <motion.span
                  key={index}
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ 
                    duration: 0.5, 
                    delay: index * 0.05,
                    ease: "easeOut"
                  }}
                  style={{ display: 'inline-block' }}
                >
                  {char === ' ' ? '\u00A0' : char}
                </motion.span>
              ))}
            </motion.h1>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-6 pt-8 pb-12">

        {/* About Section with ProfileCard */}
        <section id="about" className="min-h-[65vh] flex items-center mb-20 scroll-mt-24">
          <div className="flex flex-col lg:flex-row gap-12 items-center">
            {/* ProfileCard on the left */}
            <motion.div 
              className="flex-shrink-0 mx-auto lg:mx-0"
              initial={{ opacity: 0, x: -100 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            >
              <ProfileCard
                name="Gülbin Şahin"
                title=""
                handle="gulbinsahin"
                status="Online"
                contactText="İletişim"
                avatarUrl={profilePhoto}
                miniAvatarUrl={profileGif}
                showUserInfo={false}
                enableTilt={true}
                enableMobileTilt={false}
                onContactClick={() => window.location.href = '#contact'}
              />
            </motion.div>

            {/* About content on the right */}
            <motion.div 
              className="flex-1 flex flex-col justify-center"
              initial={{ opacity: 0, x: 100 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            >
              <h2 className="text-white mb-6">Hakkımda</h2>
              <div className="space-y-4 text-slate-300">
                <p className="text-xl">
                  Merhaba, ben Gülbin. Yazılıma, görsel tasarıma ve yaratıcı projeler üretmeye ilgi duyan bir istatistik öğrencisiyim. Şu anda farklı yazılım dillerini öğreniyor ve kendimi geliştiriyorum. Hedefim; teknik becerilerimi sürekli geliştirip tasarım ve yazılımı bir araya getiren özgün işler ortaya koymak. Büyüyünce shitpost canavarı olacağım.
                </p>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Skills */}
        <section className="mb-20">
          <h2 className="text-white mb-6">Kullandığım Teknolojiler</h2>
          <div className="flex flex-wrap gap-2">
            {skills.map((skill, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ 
                  duration: 0.4, 
                  delay: index * 0.1,
                  ease: "easeOut"
                }}
              >
                <Badge 
                  variant="secondary"
                  className="px-4 py-2 bg-slate-800 text-slate-200 border-slate-700"
                >
                  {skill}
                </Badge>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Projects */}
        <section id="projects" className="mb-20 scroll-mt-24">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-white">Ödevler</h2>
            <button
              onClick={() => fetchGitHubRepos(0, true)}
              disabled={isLoading}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 disabled:bg-slate-900 text-slate-200 rounded-lg border border-slate-700 transition-colors flex items-center gap-2"
            >
              <svg 
                className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              {isLoading ? 'Yenileniyor...' : 'Yenile'}
            </button>
          </div>
          
          {isLoading && (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
              <p className="text-slate-400 mt-4">Projeler yükleniyor...</p>
            </div>
          )}
          
          {error && (
            <div className="text-center py-12">
              <p className="text-yellow-400">⚠️ {error}</p>
            </div>
          )}
          
          {!isLoading && !error && projects.length === 0 && (
            <div className="text-center py-12">
              <p className="text-slate-400">Henüz proje bulunamadı.</p>
            </div>
          )}
          
          <div className="space-y-8">
            {projects.map((project, index) => {
              const isLeft = index % 2 === 0;
              return (
                <motion.div 
                  key={project.id} 
                  className={`flex gap-4 items-start ${isLeft ? '' : 'flex-row-reverse'}`}
                  initial={{ opacity: 0, x: isLeft ? -100 : 100 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                >
                  {/* Profile Photo */}
                  <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-slate-600 flex-shrink-0">
                    <img src={profilePhoto} alt="Profile" className="w-full h-full object-cover" />
                  </div>
                  
                  {/* Chat Bubble */}
                  <div className="flex-1">
                    {/* Message Header */}
                    <div className={`flex items-center gap-2 mb-2 ${isLeft ? '' : 'justify-end'}`}>
                      <span className="text-white">Gülbin Şahin</span>
                    </div>
                    
                    {/* Message Bubble */}
                    <Card className="overflow-hidden hover:shadow-lg transition-shadow bg-slate-800 border-slate-700 rounded-2xl">
                      <div className="p-6">
                        <div className="flex items-start justify-between mb-3">
                          <h3 className="text-white">
                            {project.name}
                          </h3>
                          <a 
                            href={project.html_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-slate-400 hover:text-white transition-colors"
                          >
                            <ExternalLink className="h-5 w-5" />
                          </a>
                        </div>
                        <p className="text-slate-300 mb-4">
                          {project.description || 'Açıklama eklenmemiş'}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {project.language && (
                            <Badge 
                              variant="secondary"
                              className="bg-slate-700 text-slate-200 border-slate-600"
                            >
                              {project.language}
                            </Badge>
                          )}
                          {project.topics.slice(0, 5).map((topic, tagIndex) => (
                            <Badge 
                              key={tagIndex} 
                              variant="outline"
                              className="border-slate-600 text-slate-300"
                            >
                              {topic}
                            </Badge>
                          ))}
                          {project.stargazers_count > 0 && (
                            <Badge 
                              variant="outline"
                              className="border-slate-600 text-slate-300"
                            >
                              ⭐ {project.stargazers_count}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </Card>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* Contact */}
        <section id="contact" className="mb-20 scroll-mt-24">
          <h2 className="text-white mb-6">İletişim 📬</h2>
          <p className="text-slate-300 mb-8">
            Benimle iletişime geçmek isterseniz aşağıdaki kanallardan ulaşabilirsiniz!
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Email Card */}
            <motion.a 
              href="mailto:25050229@ogrenci.ankara.edu.tr" 
              className="block p-6 bg-slate-800 border border-slate-700 rounded-lg hover:border-slate-500 transition-all hover:shadow-lg group"
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.5, ease: "easeOut", delay: 0 }}
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-slate-700 rounded-full flex items-center justify-center group-hover:bg-slate-600 transition-colors">
                  <Mail className="w-6 h-6 text-slate-300" />
                </div>
                <div className="flex-1">
                  <h3 className="text-white mb-1">Email</h3>
                  <p className="text-slate-400 text-sm">25050229@ogrenci.ankara.edu.tr</p>
                </div>
              </div>
            </motion.a>

            {/* LinkedIn Card */}
            <motion.a 
              href="https://www.linkedin.com/in/g%C3%BClbin-%C5%9Fahin?utm_source=share&utm_campaign=share_via&utm_content=profile&utm_medium=android_app" 
              target="_blank"
              rel="noopener noreferrer"
              className="block p-6 bg-slate-800 border border-slate-700 rounded-lg hover:border-slate-500 transition-all hover:shadow-lg group"
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.5, ease: "easeOut", delay: 0.15 }}
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-slate-700 rounded-full flex items-center justify-center group-hover:bg-slate-600 transition-colors">
                  <Linkedin className="w-6 h-6 text-slate-300" />
                </div>
                <div className="flex-1">
                  <h3 className="text-white mb-1">LinkedIn</h3>
                  <p className="text-slate-400 text-sm">Profesyonel Profil</p>
                </div>
              </div>
            </motion.a>

            {/* GitHub Card */}
            <motion.a 
              href="https://github.com/DolphinFisher" 
              target="_blank"
              rel="noopener noreferrer"
              className="block p-6 bg-slate-800 border border-slate-700 rounded-lg hover:border-slate-500 transition-all hover:shadow-lg group"
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.5, ease: "easeOut", delay: 0.3 }}
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-slate-700 rounded-full flex items-center justify-center group-hover:bg-slate-600 transition-colors">
                  <Github className="w-6 h-6 text-slate-300" />
                </div>
                <div className="flex-1">
                  <h3 className="text-white mb-1">GitHub</h3>
                  <p className="text-slate-400 text-sm">Kod Projelerim</p>
                </div>
              </div>
            </motion.a>
          </div>
        </section>


      </div>
      </div>
    </ClickSpark>
  );
}
