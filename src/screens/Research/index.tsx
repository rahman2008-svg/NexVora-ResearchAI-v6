import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, Share, Text, TextInput, TouchableOpacity, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import WebSearch from '@/utils/ToolsManager/tools/webSearch';
import SafeView from '@/components/SafeView';
import { PATHS } from '@/utils/paths';

type Source = { author: string; year: string; title: string; url: string };
type Project = { id: string; title: string; notes: string[]; sources: Source[] };
type Style = 'APA' | 'MLA' | 'IEEE';
const KEY = 'nexvora_research_projects';
const EMPTY: Source = { author: '', year: '', title: '', url: '' };
const text = 'text-white light:text-[#080914]';
const card = 'bg-[#111426] light:bg-[#EDF2FA] rounded-2xl p-4 mb-3';

function cite(s: Source, style: Style, n: number) {
  const a = s.author || 'Unknown author';
  const y = s.year || 'n.d.';
  if (style === 'MLA') return `${a}. "${s.title}." ${y}, ${s.url}.`;
  if (style === 'IEEE') return `[${n}] ${a}, "${s.title}," ${y}. [Online]. Available: ${s.url}`;
  return `${a}. (${y}). ${s.title}. ${s.url}`;
}

function Button({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} accessibilityRole="button" className="bg-[#782BFF] rounded-xl p-3 mb-3 items-center">
      <Text className="text-white font-semibold">{label}</Text>
    </TouchableOpacity>
  );
}

function Field({ value, onChange, hint }: { value: string; onChange: (v: string) => void; hint: string }) {
  return (
    <TextInput value={value} onChangeText={onChange} placeholder={hint} placeholderTextColor="#8A8FAD"
      accessibilityLabel={hint} multiline className={`${card} ${text}`} />
  );
}

export default function Research({ navigation }: any) {
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [openId, setOpenId] = useState('');
  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  const [source, setSource] = useState<Source>(EMPTY);
  const [style, setStyle] = useState<Style>('APA');
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<{ title: string; link: string; snippet: string; published?: string }[]>([]);
  const [busy, setBusy] = useState(false);
  const [about, setAbout] = useState(false);

  const search = async () => {
    if (!query.trim() || busy) return;
    setBusy(true);
    setError('');
    setResults([]);
    const found = await WebSearch._youSearch(query.trim()).catch(() => null);
    setBusy(false);
    if (!found) return setError('Search failed. Check your connection or try later (the free tier has a daily limit).');
    if (!found.length) return setError('No results found.');
    setResults(found);
  };

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then(v => setProjects(v ? JSON.parse(v) : []))
      // projects stays null, so nothing can overwrite unreadable data
      .catch(() => setError('Could not read your saved projects.'));
  }, []);

  const save = (next: Project[]) => {
    setProjects(next);
    AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => setError('Could not save. Check free storage.'));
  };
  const project = projects?.find(p => p.id === openId);
  const update = (p: Project) => save(projects!.map(x => (x.id === p.id ? p : x)));
  const confirm = (what: string, run: () => void) =>
    Alert.alert(`Delete ${what}?`, undefined, [{ text: 'Cancel' }, { text: 'Delete', style: 'destructive', onPress: run }]);

  const share = (p: Project) =>
    Share.share({
      message: `# ${p.title}\n\n## Notes\n\n${p.notes.map(n => `- ${n}`).join('\n')}\n\n## References\n\n${p.sources.map((s, i) => cite(s, style, i + 1)).join('\n\n')}`,
    });

  return (
    <SafeView>
      <ScrollView className="flex-1 p-4" keyboardShouldPersistTaps="handled">
        <TouchableOpacity onPress={() => (project ? (setOpenId(''), setResults([]), setQuery(''), setError('')) : navigation.navigate(PATHS.home))}>
          <Text className="text-[#00D5FF] light:text-[#782BFF] mb-3">Back</Text>
        </TouchableOpacity>
        <Text className={`${text} text-2xl font-semibold mb-4`}>{project ? project.title : 'Research projects'}</Text>
        {!!error && <Text className={`${text} mb-3`}>{error}</Text>}

        {projects && !project && (
          <View>
            <Button label={about ? 'Hide credits' : 'Credits and licence'} onPress={() => setAbout(!about)} />
            {about && (
              <Text selectable className={`${card} ${text}`}>
                {"NexVora ResearchAI by NexVora Lab's Ofc. Developer: Prince AR Abdur Rahman.\n\nModified from AnythingLLM Mobile, Copyright Mintplex Labs. Licensed under GPL-3.0, with no warranty. You may share and modify it under that licence: https://www.gnu.org/licenses/gpl-3.0.html\n\nOriginal source: https://github.com/Mintplex-Labs/anythingllm-mobile"}
              </Text>
            )}
            <Field value={name} onChange={setName} hint="New project title" />
            <Button label="Create project" onPress={() => {
              if (!name.trim()) return;
              save([...projects, { id: String(Date.now()), title: name.trim(), notes: [], sources: [] }]);
              setName('');
            }} />
            {projects.length === 0 && <Text className={text}>No projects yet. Create one to save notes and sources.</Text>}
            {projects.map(p => (
              <TouchableOpacity key={p.id} className={card} onPress={() => setOpenId(p.id)}
                onLongPress={() => confirm(p.title, () => save(projects.filter(x => x.id !== p.id)))}>
                <Text className={text}>{p.title}</Text>
                <Text className="text-[#A5A9C5] light:text-[#6F6F71]">{p.notes.length} notes, {p.sources.length} sources. Hold to delete.</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {project && (
          <View className="pb-10">
            <Field value={query} onChange={setQuery} hint="Search the web for sources" />
            <Button label={busy ? 'Searching…' : 'Search'} onPress={search} />
            {results.map(r => (
              <TouchableOpacity key={r.link} className={card} onPress={() => {
                if (project.sources.some(x => x.url === r.link)) return;
                update({ ...project, sources: [...project.sources, { author: r.link.split('/')[2] || '', year: r.published?.match(/^\d{4}/)?.[0] || '', title: r.title, url: r.link }] });
              }}>
                <Text className={text}>{r.title}</Text>
                <Text numberOfLines={3} className="text-[#A5A9C5] light:text-[#6F6F71]">{r.snippet}</Text>
                <Text className="text-[#00D5FF] light:text-[#782BFF]">{project.sources.some(x => x.url === r.link) ? 'Saved' : 'Tap to save source'}</Text>
              </TouchableOpacity>
            ))}
            <Field value={note} onChange={setNote} hint="Write a note" />
            <Button label="Save note" onPress={() => {
              if (!note.trim()) return;
              update({ ...project, notes: [...project.notes, note.trim()] });
              setNote('');
            }} />
            {project.notes.map((n, i) => (
              <TouchableOpacity key={i} className={card} onLongPress={() => confirm('note', () => update({ ...project, notes: project.notes.filter((_, j) => j !== i) }))}>
                <Text className={text}>{n}</Text>
              </TouchableOpacity>
            ))}
            {(['author', 'year', 'title', 'url'] as const).map(k => (
              <Field key={k} value={source[k]} onChange={v => setSource({ ...source, [k]: v })} hint={`Source ${k}`} />
            ))}
            <Button label="Add source" onPress={() => {
              if (!source.title.trim()) return setError('A source needs a title.');
              setError('');
              update({ ...project, sources: [...project.sources, source] });
              setSource(EMPTY);
            }} />
            <Button label={`Citation style: ${style}`} onPress={() => setStyle(style === 'APA' ? 'MLA' : style === 'MLA' ? 'IEEE' : 'APA')} />
            {project.sources.map((s, i) => (
              <TouchableOpacity key={i} className={card} onLongPress={() => confirm('source', () => update({ ...project, sources: project.sources.filter((_, j) => j !== i) }))}>
                <Text selectable className={text}>{cite(s, style, i + 1)}</Text>
              </TouchableOpacity>
            ))}
            <Button label="Share report as Markdown" onPress={() => share(project)} />
          </View>
        )}
      </ScrollView>
    </SafeView>
  );
}
