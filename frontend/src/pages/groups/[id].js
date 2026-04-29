import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import axios from 'axios';
import Link from 'next/link';
import { formatDistanceToNow, format } from 'date-fns';
import { ru, kk } from 'date-fns/locale'; // Для корректных дат
import { useAuth, API } from '../../context/AuthContext';
import { useWS } from '../../context/WSContext';
import { useToast } from '../../context/ToastContext';

// --- СЛОВАРЬ ПЕРЕВОДОВ ---
const TRANSLATIONS = {
  ru: {
    posts: 'Посты',
    events: 'События',
    chat: 'Чат',
    members: 'Участники',
    join: 'Вступить в группу',
    deleteGroup: 'Удалить группу',
    created: 'Создано',
    membersCount: 'участников',
    placeholderPost: 'Поделитесь чем-нибудь с группой...',
    postBtn: 'Опубликовать',
    noPosts: 'Постов пока нет',
    comments: 'комментариев',
    writeComment: 'Написать комментарий...',
    newEvent: '+ Новое событие',
    noEvents: 'Событий пока нет',
    going: 'Пойду',
    notGoing: 'Не пойду',
    typeMsg: 'Введите сообщение...',
    send: 'Отправить',
    inviteTitle: 'Пригласить людей',
    searchPlaceholder: 'Поиск по имени...',
    inviteBtn: 'Пригласить',
    creator: '👑 Создатель',
    member: '✓ Участник',
    noMsgs: 'Сообщений пока нет. Напишите первым!'
  },
  kk: {
    posts: 'Жазбалар',
    events: 'Іс-шаралар',
    chat: 'Чат',
    members: 'Қатысушылар',
    join: 'Топқа қосылу',
    deleteGroup: 'Топты жою',
    created: 'Құрастырылған',
    membersCount: 'қатысушы',
    placeholderPost: 'Топпен бірдеңе бөлісіңіз...',
    postBtn: 'Жариялау',
    noPosts: 'Жазбалар әлі жоқ',
    comments: 'пікір',
    writeComment: 'Пікір жазу...',
    newEvent: '+ Жаңа іс-шара',
    noEvents: 'Іс-шаралар әлі жоқ',
    going: 'Барамын',
    notGoing: 'Бармаймын',
    typeMsg: 'Хабарлама жазыңыз...',
    send: 'Жіберу',
    inviteTitle: 'Адамдарды шақыру',
    searchPlaceholder: 'Есім бойынша іздеу...',
    inviteBtn: 'Шақыру',
    creator: '👑 Құрастырушы',
    member: '✓ Қатысушы',
    noMsgs: 'Хабарламалар жоқ. Бірінші болып жазыңыз!'
  }
};

const EMOJIS = ['😊','😂','❤️','👍','🎉','🔥','💯','😭','🙏','😍','🤔','👏','😎','🥳','💪','✨','🙌','😅','🤣','🫡'];

export default function GroupDetail() {
  const router = useRouter();
  const { id } = router.query;
  const { user } = useAuth();
  const { send, on } = useWS();
  const toast = useToast();

  // Локализация
  const [lang, setLang] = useState('ru'); 
  const t = (key) => TRANSLATIONS[lang][key] || key;
  const dateLocale = lang === 'ru' ? ru : kk;

  // Состояния данных
  const [group, setGroup] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('posts');
  const [posts, setPosts] = useState([]);
  const [events, setEvents] = useState([]);
  const [messages, setMessages] = useState([]);

  // Формы и UI
  const [postContent, setPostContent] = useState('');
  const [postImage, setPostImage] = useState(null);
  const [msgContent, setMsgContent] = useState('');
  const [showEmoji, setShowEmoji] = useState(false);
  const [inviteQ, setInviteQ] = useState('');
  const [inviteResults, setInviteResults] = useState([]);
  const [showEventForm, setShowEventForm] = useState(false);
  const [eventForm, setEventForm] = useState({ title:'', description:'', event_time:'' });
  const [expandedPost, setExpandedPost] = useState(null);
  const [comments, setComments] = useState({});
  const [commentText, setCommentText] = useState({});

  const msgEndRef = useRef();
  const postFileRef = useRef();

  // --- ЭФФЕКТЫ ---
  useEffect(() => { if (id) fetchGroup(); }, [id]);
  useEffect(() => {
    if (!id) return;
    if (tab === 'posts') fetchPosts();
    if (tab === 'events') fetchEvents();
    if (tab === 'chat') fetchMessages();
  }, [tab, id]);

  useEffect(() => {
    if (tab === 'chat') msgEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, tab]);

  useEffect(() => {
    if (!id) return;
    return on('group_message', msg => {
      if (msg.group_id === id) setMessages(p => [...p, msg]);
    });
  }, [id, on]);

  // --- API ФУНКЦИИ ---
  const fetchGroup = async () => {
    try { 
      const r = await axios.get(`${API}/api/groups/${id}`, { withCredentials: true }); 
      setGroup(r.data); 
    } catch { 
      router.push('/groups'); 
    }
    setLoading(false);
  };

  const fetchPosts = async () => { try { const r = await axios.get(`${API}/api/groups/${id}/posts`, { withCredentials: true }); setPosts(r.data || []); } catch {} };
  const fetchEvents = async () => { try { const r = await axios.get(`${API}/api/groups/${id}/events`, { withCredentials: true }); setEvents(r.data || []); } catch {} };
  const fetchMessages = async () => { try { const r = await axios.get(`${API}/api/groups/${id}/messages`, { withCredentials: true }); setMessages(r.data || []); } catch {} };

  const handleJoin = async () => {
    try {
      await axios.post(`${API}/api/groups/${id}/join`, {}, { withCredentials: true });
      toast.success(lang === 'ru' ? 'Добро пожаловать!' : 'Қош келдіңіз!');
      fetchGroup();
    } catch (e) { toast.error(e.response?.data?.error || 'Error'); }
  };

  const submitPost = async e => {
    e.preventDefault();
    if (!postContent.trim()) return;
    const fd = new FormData(); fd.append('content', postContent);
    if (postImage) fd.append('image', postImage);
    try {
      const r = await axios.post(`${API}/api/groups/${id}/posts`, fd, { withCredentials: true });
      setPosts(p => [{ ...r.data, author: user, comment_count: 0 }, ...p]);
      setPostContent(''); setPostImage(null);
    } catch (e) { toast.error('Error creating post'); }
  };

  const sendMessage = e => {
    e.preventDefault(); if (!msgContent.trim()) return;
    send('group_message', { group_id: id, content: msgContent });
    setMsgContent(''); setShowEmoji(false);
  };

  const respondEvent = async (eid, response) => {
    await axios.post(`${API}/api/groups/${id}/events/${eid}/respond`, { response }, { withCredentials: true });
    setEvents(p => p.map(ev => ev.id === eid ? { ...ev, user_response: response } : ev));
    toast.success('✓');
  };

  // --- RENDERING ---
  if (loading) return <div className="flex justify-center py-20"><div className="w-10 h-10 border-4 border-zinc-900 border-t-transparent rounded-full animate-spin"/></div>;
  if (!group) return null;

  const isMember = group.is_member;
  const isCreator = group.is_creator;

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 anim-fade">
      
      {/* ПЕРЕКЛЮЧАТЕЛЬ ЯЗЫКА */}
      <div className="flex justify-end gap-2 mb-6">
        <button onClick={() => setLang('ru')} className={`btn btn-sm ${lang === 'ru' ? 'btn-primary' : 'btn-secondary'}`}>RU</button>
        <button onClick={() => setLang('kk')} className={`btn btn-sm ${lang === 'kk' ? 'btn-primary' : 'btn-secondary'}`}>KZ</button>
      </div>

      {/* ШАПКА ГРУППЫ */}
      <div className="card p-6 mb-6 flex flex-col md:flex-row gap-6 items-center md:items-start">
        <div className="w-24 h-24 rounded-2xl bg-zinc-900 flex items-center justify-center text-white text-4xl font-bold shrink-0 shadow-xl">
          {group.title[0].toUpperCase()}
        </div>
        <div className="flex-1 text-center md:text-left">
          <h1 className="text-3xl font-black tracking-tight">{group.title}</h1>
          <p className="text-zinc-500 mt-2 leading-relaxed">{group.description}</p>
          <div className="flex items-center justify-center md:justify-start gap-3 mt-4 text-xs font-bold text-zinc-400 uppercase tracking-widest">
            <span>{t('created')} {group.creator_name}</span>
            <span>•</span>
            <span>{group.members?.length || 0} {t('membersCount')}</span>
          </div>
        </div>
        <div className="flex flex-col gap-2 w-full md:w-auto">
          {!isMember ? (
            <button onClick={handleJoin} className="btn btn-primary w-full">{t('join')}</button>
          ) : (
            <span className={`badge text-center ${isCreator ? 'badge-blue' : 'badge-neutral'}`}>
              {isCreator ? t('creator') : t('member')}
            </span>
          )}
          {isCreator && (
            <button onClick={() => {if(confirm('?')) axios.delete(`${API}/api/groups/${id}`, {withCredentials:true}).then(()=>router.push('/groups'))}} 
                    className="btn btn-danger btn-sm">{t('deleteGroup')}</button>
          )}
        </div>
      </div>

      {!isMember ? (
        <div className="card p-20 text-center">
          <p className="text-xl font-bold">{t('join')}</p>
          <p className="text-zinc-400 mt-2">{lang === 'ru' ? 'Контент доступен только участникам' : 'Мазмұны тек мүшелерге қолжетімді'}</p>
        </div>
      ) : (
        <>
          {/* ТАБЫ */}
          <div className="flex gap-1 mb-6 bg-zinc-100 dark:bg-zinc-800 p-1 rounded-xl">
            {[['posts', t('posts')], ['events', t('events')], ['chat', t('chat')], ['members', t('members')]].map(([k, l]) => (
              <button key={k} onClick={() => setTab(k)}
                className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all
                  ${tab === k ? 'bg-white dark:bg-zinc-900 shadow-sm text-zinc-900 dark:text-white' : 'text-zinc-500 hover:text-zinc-700'}`}>
                {l}
              </button>
            ))}
          </div>

          {/* ПОСТЫ */}
          {tab === 'posts' && (
            <div className="space-y-6">
              <form onSubmit={submitPost} className="card p-4">
                <textarea 
                  value={postContent} 
                  onChange={e => setPostContent(e.target.value)}
                  placeholder={t('placeholderPost')}
                  className="w-full bg-transparent border-0 outline-none text-sm resize-none min-h-[100px]" 
                />
                <div className="flex justify-between items-center mt-4 pt-4 border-t">
                  <button type="button" onClick={() => postFileRef.current.click()} className="text-zinc-400 hover:text-zinc-900 transition-colors">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                  </button>
                  <input ref={postFileRef} type="file" hidden onChange={e => setPostImage(e.target.files[0])} />
                  <button type="submit" disabled={!postContent.trim()} className="btn btn-primary btn-sm">{t('postBtn')}</button>
                </div>
              </form>

              {posts.map(p => (
                <div key={p.id} className="card p-6 anim-scale">
                  <div className="flex items-center gap-3 mb-4">
                    <img src={p.author?.avatar ? `${API}${p.author.avatar}` : '/default-avatar.png'} className="w-10 h-10 rounded-full border" alt=""/>
                    <div>
                      <p className="font-bold text-sm">{p.author?.first_name} {p.author?.last_name}</p>
                      <p className="text-[10px] uppercase font-black text-zinc-400 tracking-tighter">
                        {formatDistanceToNow(new Date(p.created_at), { addSuffix: true, locale: dateLocale })}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm leading-relaxed mb-4">{p.content}</p>
                  {p.image && <img src={`${API}${p.image}`} className="rounded-xl w-full mb-4 border" alt=""/>}
                  
                  <div className="flex gap-4 border-t pt-4">
                    <button className="text-xs font-bold text-zinc-400 hover:text-zinc-900">👍 {p.likes_count || 0}</button>
                    <button onClick={() => loadComments(p.id)} className="text-xs font-bold text-zinc-400 hover:text-zinc-900">
                      💬 {p.comment_count || 0} {t('comments')}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ЧАТ */}
          {tab === 'chat' && (
            <div className="card flex flex-col h-[65vh] overflow-hidden">
              <div className="flex-1 overflow-y-auto p-6 space-y-4 scrollbar-modern">
                {messages.length === 0 && <div className="text-center py-20 text-zinc-400 font-bold">{t('noMsgs')}</div>}
                {messages.map((m, i) => {
                  const mine = m.sender_id === user.id;
                  return (
                    <div key={m.id || i} className={`flex items-end gap-2 ${mine ? 'flex-row-reverse' : ''}`}>
                      <img src={m.sender?.avatar ? `${API}${m.sender.avatar}` : '/default-avatar.png'} className="w-6 h-6 rounded-full" alt=""/>
                      <div className={`max-w-[75%] p-3 rounded-2xl text-sm ${mine ? 'bg-zinc-900 text-white rounded-br-none' : 'bg-zinc-100 text-zinc-900 rounded-bl-none'}`}>
                        {m.content}
                      </div>
                    </div>
                  );
                })}
                <div ref={msgEndRef} />
              </div>
              <form onSubmit={sendMessage} className="p-4 border-t flex gap-2 bg-zinc-50 dark:bg-zinc-900">
                <input 
                  value={msgContent} 
                  onChange={e => setMsgContent(e.target.value)}
                  placeholder={t('typeMsg')} 
                  className="input flex-1" 
                />
                <button type="submit" className="btn btn-primary btn-sm">{t('send')}</button>
              </form>
            </div>
          )}

          {/* ИВЕНТЫ */}
          {tab === 'events' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-black uppercase tracking-tighter">{t('events')}</h2>
                <button onClick={() => setShowEventForm(!showEventForm)} className="btn btn-primary btn-sm">{t('newEvent')}</button>
              </div>

              {events.map(ev => (
                <div key={ev.id} className="card p-6">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-bold text-lg">{ev.title}</h3>
                      <p className="text-sm text-zinc-500 mt-1">{ev.description}</p>
                      <p className="text-xs font-black text-zinc-900 mt-4 uppercase tracking-widest bg-zinc-100 inline-block px-2 py-1 rounded">
                        {format(new Date(ev.event_time), 'PPP p', { locale: dateLocale })}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-bold text-emerald-500">✓ {ev.going_count}</span>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-6">
                    <button onClick={() => respondEvent(ev.id, 'going')} 
                      className={`btn flex-1 ${ev.user_response === 'going' ? 'btn-primary' : 'btn-secondary'}`}>
                      {t('going')}
                    </button>
                    <button onClick={() => respondEvent(ev.id, 'not_going')} 
                      className={`btn flex-1 ${ev.user_response === 'not_going' ? 'btn-danger' : 'btn-secondary'}`}>
                      {t('notGoing')}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* МЕМБЕРЫ */}
          {tab === 'members' && (
            <div className="space-y-6">
              <div className="card p-6">
                <h3 className="font-bold mb-4">{t('inviteTitle')}</h3>
                <input 
                  value={inviteQ} 
                  onChange={e => searchInvite(e.target.value)} 
                  placeholder={t('searchPlaceholder')} 
                  className="input" 
                />
                {inviteResults.length > 0 && (
                  <div className="mt-4 space-y-2">
                    {inviteResults.map(u => (
                      <div key={u.id} className="flex items-center justify-between p-2 border rounded-lg">
                        <span className="text-sm font-bold">{u.first_name} {u.last_name}</span>
                        <button onClick={() => sendInvite(u.id)} className="btn btn-primary btn-sm">{t('inviteBtn')}</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(group.members || []).map(m => (
                  <Link key={m.id} href={`/profile/${m.id}`} className="card p-4 flex items-center gap-4 hover:border-zinc-900 transition-colors">
                    <img src={m.avatar ? `${API}${m.avatar}` : '/default-avatar.png'} className="w-12 h-12 rounded-xl" alt=""/>
                    <div className="flex-1">
                      <p className="font-bold text-sm">{m.first_name} {m.last_name}</p>
                      {m.id === group.creator_id && <span className="text-[9px] font-black uppercase text-zinc-400 tracking-widest">{t('creator')}</span>}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}