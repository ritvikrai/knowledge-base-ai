'use client'
import { useState } from 'react'
import { Brain, Search, Plus, FileText, Link, Image, MessageSquare, Sparkles, Folder } from 'lucide-react'

const MOCK_ITEMS = [
  { id: 1, type: 'note', title: 'React Server Components Guide', content: 'RSC allows rendering on server...', tags: ['react', 'web'], date: '2 days ago' },
  { id: 2, type: 'link', title: 'The Future of AI Agents', content: 'https://example.com/ai-agents', tags: ['ai', 'research'], date: '1 week ago' },
  { id: 3, type: 'note', title: 'Meeting Notes: Product Strategy', content: 'Q4 focus areas...', tags: ['work', 'strategy'], date: '3 days ago' },
  { id: 4, type: 'image', title: 'System Architecture Diagram', content: 'architecture.png', tags: ['engineering'], date: '5 days ago' },
]

export default function Home() {
  const [items, setItems] = useState(MOCK_ITEMS)
  const [query, setQuery] = useState('')
  const [chatQuery, setChatQuery] = useState('')
  const [chatResponse, setChatResponse] = useState('')
  const [searching, setSearching] = useState(false)

  const askKnowledge = async () => {
    if (!chatQuery.trim()) return
    setSearching(true)
    await new Promise(resolve => setTimeout(resolve, 1500))
    setChatResponse(`Based on your knowledge base, here's what I found:\n\n**React Server Components** allow you to render components on the server, reducing client-side JavaScript. This connects to your notes about Q4 product strategy where you mentioned focusing on performance improvements.\n\nRelated items:\n- React Server Components Guide\n- Meeting Notes: Product Strategy`)
    setSearching(false)
  }

  const typeIcons = { note: FileText, link: Link, image: Image }

  const filteredItems = items.filter(item => 
    !query || item.title.toLowerCase().includes(query.toLowerCase()) || 
    item.tags.some(t => t.toLowerCase().includes(query.toLowerCase()))
  )

  return (
    <main className="min-h-screen bg-gradient-to-br from-purple-50 to-fuchsia-100 p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-800 mb-2 flex items-center gap-3">
          <Brain className="text-purple-600" />
          Knowledge Base
        </h1>
        <p className="text-gray-600 mb-8">Your AI-powered second brain</p>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            <div className="bg-white rounded-xl p-4 shadow-sm flex gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search your knowledge..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <button className="px-4 py-2 bg-purple-500 text-white rounded-lg flex items-center gap-2">
                <Plus size={18} /> Add
              </button>
            </div>

            <div className="grid gap-4">
              {filteredItems.map((item) => {
                const Icon = typeIcons[item.type]
                return (
                  <div key={item.id} className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow cursor-pointer">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                        <Icon className="text-purple-600" size={20} />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-800">{item.title}</h3>
                        <p className="text-sm text-gray-500 mt-1 line-clamp-2">{item.content}</p>
                        <div className="flex items-center gap-2 mt-2">
                          {item.tags.map(tag => (
                            <span key={tag} className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded text-xs">#{tag}</span>
                          ))}
                          <span className="text-xs text-gray-400 ml-auto">{item.date}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-xl p-5 shadow-sm">
              <h3 className="font-medium text-gray-800 mb-3 flex items-center gap-2">
                <MessageSquare className="text-purple-500" /> Ask Your Knowledge
              </h3>
              <textarea
                value={chatQuery}
                onChange={(e) => setChatQuery(e.target.value)}
                placeholder="Ask anything about your saved knowledge..."
                className="w-full h-24 p-3 border border-gray-200 rounded-lg resize-none focus:ring-2 focus:ring-purple-500"
              />
              <button
                onClick={askKnowledge}
                disabled={searching || !chatQuery.trim()}
                className="w-full mt-2 py-2 bg-gradient-to-r from-purple-500 to-fuchsia-500 text-white rounded-lg font-medium disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <Sparkles size={16} /> {searching ? 'Thinking...' : 'Ask AI'}
              </button>
              {chatResponse && (
                <div className="mt-4 p-3 bg-purple-50 rounded-lg">
                  <p className="text-sm text-gray-700 whitespace-pre-wrap">{chatResponse}</p>
                </div>
              )}
            </div>

            <div className="bg-white rounded-xl p-5 shadow-sm">
              <h3 className="font-medium text-gray-800 mb-3 flex items-center gap-2">
                <Folder className="text-purple-500" /> Collections
              </h3>
              <div className="space-y-2">
                {['Work', 'Research', 'Personal', 'Learning'].map((col) => (
                  <div key={col} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-lg cursor-pointer">
                    <span className="text-gray-700">{col}</span>
                    <span className="text-xs text-gray-400">{Math.floor(Math.random() * 20) + 5}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
