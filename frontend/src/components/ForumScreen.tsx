import React, { useState } from 'react';
import { MessageSquare, Users, Hash, Globe, Plus, Send } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Input } from './ui/input';
import { ScrollArea } from './ui/scroll-area';

export function ForumScreen() {
  const [selectedChannel, setSelectedChannel] = useState<string | null>(null);
  const [message, setMessage] = useState('');

  const channels = [
    {
      id: 'general',
      name: 'Salon général',
      icon: Hash,
      lastMessage: 'Quelqu\'un aurait une rallonge à me prêter ?',
      lastMessageTime: '15 min',
      unreadCount: 3,
      members: 54,
    },
    {
      id: 'etage1',
      name: 'Étage 1',
      icon: Hash,
      lastMessage: 'La machine à laver fait un bruit bizarre...',
      lastMessageTime: '45 min',
      unreadCount: 1,
      members: 18,
    },
    {
      id: 'etage2',
      name: 'Étage 2',
      icon: Hash,
      lastMessage: 'Qui veut faire une pizza party ce soir ?',
      lastMessageTime: '1h',
      unreadCount: 0,
      members: 16,
    },
    {
      id: 'etage3',
      name: 'Étage 3',
      icon: Hash,
      lastMessage: 'Merci pour l\'aide avec le déménagement !',
      lastMessageTime: '2h',
      unreadCount: 0,
      members: 20,
    },
    {
      id: 'inter-residences',
      name: 'Inter-résidences',
      icon: Globe,
      lastMessage: 'Concert gratuit au campus demain !',
      lastMessageTime: '30 min',
      unreadCount: 5,
      members: 240,
    },
  ];

  const messages = [
    {
      id: 1,
      user: 'Julie Dupont',
      avatar: 'https://images.unsplash.com/photo-1568880893176-fb2bdab44e41?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdHVkZW50JTIwcHJvZmlsZSUyMHBob3RvfGVufDF8fHx8MTc1OTA0NzI4OHww&ixlib=rb-4.1.0&q=80&w=1080',
      message: 'Quelqu\'un aurait une rallonge à me prêter ? 🙏',
      time: '15:30',
      floor: 'Étage 3',
    },
    {
      id: 2,
      user: 'Thomas Martin',
      avatar: null,
      message: 'J\'en ai une, je peux te la prêter !',
      time: '15:32',
      floor: 'Étage 2',
    },
    {
      id: 3,
      user: 'Sophie Chen',
      avatar: null,
      message: 'Super, merci Thomas ! 😊',
      time: '15:35',
      floor: 'Étage 3',
    },
    {
      id: 4,
      user: 'Marc Antoine',
      avatar: null,
      message: 'N\'hésitez pas à utiliser le groupe WhatsApp aussi pour ce genre de demandes',
      time: '15:40',
      floor: 'Étage 1',
      isModerator: true,
    },
  ];

  if (selectedChannel) {
    return (
      <div className="flex flex-col h-full">
        {/* Channel Header */}
        <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setSelectedChannel(null)}
              >
                ←
              </Button>
              <div>
                <h2 className="font-semibold text-gray-900 dark:text-white">
                  {channels.find(c => c.id === selectedChannel)?.name}
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {channels.find(c => c.id === selectedChannel)?.members} membres
                </p>
              </div>
            </div>
            <Button variant="ghost" size="sm">
              <Users className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Messages */}
        <ScrollArea className="flex-1 p-4">
          <div className="space-y-4">
            {messages.map((msg) => (
              <div key={msg.id} className="flex items-start space-x-3">
                <Avatar className="w-8 h-8">
                  <AvatarImage src={msg.avatar || undefined} />
                  <AvatarFallback>
                    {msg.user.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2">
                    <span className="font-medium text-sm text-gray-900 dark:text-white">
                      {msg.user}
                    </span>
                    <Badge variant="outline" className="text-xs">
                      {msg.floor}
                    </Badge>
                    {msg.isModerator && (
                      <Badge className="text-xs bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                        Modérateur
                      </Badge>
                    )}
                    <span className="text-xs text-gray-500">{msg.time}</span>
                  </div>
                  <p className="text-sm text-gray-700 dark:text-gray-300 mt-1">
                    {msg.message}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>

        {/* Message Input */}
        <div className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-4">
          <div className="flex items-center space-x-2">
            <Input
              placeholder="Tapez votre message..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="flex-1"
            />
            <Button size="sm" disabled={!message.trim()}>
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Salons de discussion</h2>
        <Button size="sm">
          <Plus className="w-4 h-4 mr-2" />
          Sondage
        </Button>
      </div>

      <div className="space-y-3">
        {channels.map((channel) => {
          const Icon = channel.icon;
          return (
            <Card 
              key={channel.id} 
              className="cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              onClick={() => setSelectedChannel(channel.id)}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-lg ${
                      channel.id === 'inter-residences' 
                        ? 'bg-purple-100 dark:bg-purple-900'
                        : 'bg-blue-100 dark:bg-blue-900'
                    }`}>
                      <Icon className={`w-5 h-5 ${
                        channel.id === 'inter-residences'
                          ? 'text-purple-600 dark:text-purple-400'
                          : 'text-blue-600 dark:text-blue-400'
                      }`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2">
                        <h3 className="font-medium text-gray-900 dark:text-white">
                          {channel.name}
                        </h3>
                        {channel.unreadCount > 0 && (
                          <Badge className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
                            {channel.unreadCount}
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                        {channel.lastMessage}
                      </p>
                      <div className="flex items-center space-x-2 mt-1">
                        <span className="text-xs text-gray-400">{channel.members} membres</span>
                        <span className="text-xs text-gray-400">•</span>
                        <span className="text-xs text-gray-400">{channel.lastMessageTime}</span>
                      </div>
                    </div>
                  </div>
                  <MessageSquare className="w-5 h-5 text-gray-400" />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Quick Info */}
      <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20">
        <CardContent className="p-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
              <MessageSquare className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h3 className="font-medium text-gray-900 dark:text-white">Forum inter-résidences</h3>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Connectez-vous avec 4 autres résidences étudiantes
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}