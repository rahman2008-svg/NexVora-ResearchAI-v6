import React, { useEffect, useState } from 'react';
import { Linking, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Books, FolderOpen, House, MagnifyingGlass, User } from 'phosphor-react-native';
import SafeView from '@/components/SafeView';
import Research from '@/screens/Research';
import WebSearch from '@/utils/ToolsManager/tools/webSearch';
import { PATHS } from '@/utils/paths';

const TABS = [
  { name: 'Home', Icon: House },
  { name: 'Research', Icon: MagnifyingGlass },
  { name: 'Library', Icon: Books },
  { name: 'Projects', Icon: FolderOpen },
  { name: 'Profile', Icon: User },
] as const;
type Tab = (typeof TABS)[number]['name'];
type Item = { title: string; link: string; detail: string };
const text = 'text-white light:text-[#080914]';
const muted = 'text-[#A5A9C5] light:text-[#6F6F71]';
const card = 'bg-[#111426] light:bg-[#EDF2FA] rounded-2xl p-4 mb-3';

function Row({ title, detail, onPress }: { title: string; detail?: string; onPress: () => void }) {
  return (
    <TouchableOpacity className={card} onPress={onPress} accessibilityRole="button">
      <Text className={`${text} font-semibold`}>{title}</Text>
      {!!detail && <Text numberOfLines={3} className={muted}>{detail}</Text>}
    </TouchableOpacity>
  );
}

const open = (url: string) => /^https?:\/\//i.test(url) && Linking.openURL(url).catch(() => {});

function Page({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <SafeView>
      <ScrollView className="flex-1 p-4" keyboardShouldPersistTaps="handled">
        <Text className={`${text} text-2xl font-semibold mb-4`}>{title}</Text>
        {children}
      </ScrollView>
    </SafeView>
  );
}

function Search() {
  const [query, setQuery] = useState('');
  const [items, setItems] = useState<Item[]>([]);
  const [status, setStatus] = useState('');
  const run = async () => {
    if (!query.trim() || status === 'Searching…') return;
    setStatus('Searching…');
    setItems([]);
    const found = await WebSearch._youSearch(query.trim()).catch(() => null);
    if (!found) return setStatus('Search failed. Check your connection or try later.');
    setItems(found.map((r: any) => ({ title: r.title, link: r.link, detail: r.snippet })));
    setStatus(found.length ? '' : 'No results found.');
  };
  return (
    <Page title="Research">
      <TextInput value={query} onChangeText={setQuery} onSubmitEditing={run} returnKeyType="search"
        placeholder="Search the web" placeholderTextColor="#8A8FAD" className={`${card} ${text}`} />
      <Row title="Search" onPress={run} />
      {!!status && <Text className={`${muted} mb-3`}>{status}</Text>}
      {items.map(i => <Row key={i.link} title={i.title} detail={i.detail} onPress={() => open(i.link)} />)}
    </Page>
  );
}

function useProjects() {
  const [projects, setProjects] = useState<any[]>([]);
  const [error, setError] = useState('');
  useEffect(() => {
    AsyncStorage.getItem('nexvora_research_projects')
      .then(v => setProjects(v ? JSON.parse(v) : []))
      .catch(() => setError('Could not read your saved projects.'));
  }, []);
  return { projects, error };
}

function Home({ go }: { go: (t: Tab) => void }) {
  const { projects, error } = useProjects();
  return (
    <Page title="NexVora ResearchAI">
      <Row title="Search the web" onPress={() => go('Research')} />
      <Row title="Saved sources" onPress={() => go('Library')} />
      <Text className={`${muted} mb-2`}>{error || (projects.length ? 'Recent projects' : 'No projects yet.')}</Text>
      {projects.slice(-3).reverse().map(p => <Row key={p.id} title={p.title} onPress={() => go('Projects')} />)}
    </Page>
  );
}

function Library() {
  const { projects, error } = useProjects();
  const sources = projects.flatMap(p => p.sources.map((s: any) => ({ ...s, project: p.title })));
  return (
    <Page title="Library">
      {!!error && <Text className={muted}>{error}</Text>}
      {!error && !sources.length && <Text className={muted}>Sources you save in a project appear here.</Text>}
      {sources.map((s, i) => <Row key={i} title={s.title} detail={`${s.project}\n${s.url}`} onPress={() => open(s.url)} />)}
    </Page>
  );
}

export default function Tabs({ navigation }: any) {
  const [tab, setTab] = useState<Tab>('Home');
  const { bottom } = useSafeAreaInsets();
  const leave = (name: string) => navigation.reset({ index: 0, routes: [{ name }] });
  return (
    <View className="flex-1 bg-[#080914] light:bg-white">
      <View className="flex-1">
        {tab === 'Home' && <Home go={setTab} />}
        {tab === 'Research' && <Search />}
        {tab === 'Library' && <Library />}
        {tab === 'Projects' && <Research navigation={navigation} />}
        {tab === 'Profile' && (
          <Page title="Profile">
            <Text className={`${card} ${text}`}>{"Developer: Prince AR Abdur Rahman\nNexVora Lab's Ofc"}</Text>
            <Row title="Settings" onPress={() => leave(PATHS.user_settings)} />
            <Row title="Chat workspaces" detail="Return to the main chat screen" onPress={() => leave(PATHS.home)} />
          </Page>
        )}
      </View>
      <View className="flex-row border-t border-[#1C2038] bg-[#111426] light:bg-[#EDF2FA]" style={{ paddingBottom: bottom }}>
        {TABS.map(({ name, Icon }) => (
          <TouchableOpacity key={name} className="flex-1 items-center py-2" onPress={() => setTab(name)}
            accessibilityRole="tab" accessibilityState={{ selected: tab === name }}>
            <Icon size={22} color={tab === name ? '#00A8CC' : '#8A8FAD'} />
            <Text className={`text-xs ${tab === name ? 'text-[#00D5FF] light:text-[#782BFF]' : muted}`}>{name}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}
