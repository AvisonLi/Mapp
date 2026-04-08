import React, { useState, useEffect, useContext } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Modal } from 'react-native';
import { LanguageContext } from '../utils/LanguageContext';

export default function FilterScreen({
  visible,
  onClose,
  schools = [],
  currentFilters,
  onApplyFilters
}) {
  const { language } = useContext(LanguageContext);

  const [localFilters, setLocalFilters] = useState({
    category: currentFilters?.category || 'all',
    finance: currentFilters?.finance || 'all',
    gender: currentFilters?.gender || 'all',
    session: currentFilters?.session || 'all',
    religion: currentFilters?.religion || 'all',   // kept in state
  });

  const [activeSection, setActiveSection] = useState(null);
  const [financeOptions, setFinanceOptions] = useState([]);

  const isChinese = language === 'zh-hant' || language === 'zh-hans';
  const isHant = language === 'zh-hant';

  // Finance translations
  const financeTranslate = {
    'AIDED': '資助',
    'CAPUT': '按位津貼',
    'DIRECT SUBSIDY SCHEME': '直接資助計劃',
    'ENGLISH SCHOOLS FOUNDATION': '英基學校協會',
    'GOVERNMENT': '官立',
    'PRIVATE': '私立',
    'PRIVATE INDEPENDENT SCH SCHEME': '私立獨立學校計劃',
  };

  // Session options
  const sessionOptions = [
    { labelEn: 'All', labelHant: '全部', labelHans: '全部', value: 'all' },
    { labelEn: 'A.M.', labelHant: '上午', labelHans: '上午', value: 'A.M.' },
    { labelEn: 'P.M.', labelHant: '下午', labelHans: '下午', value: 'P.M.' },
    { labelEn: 'Whole Day', labelHant: '全日', labelHans: '全日', value: 'WHOLE DAY' },
    { labelEn: 'Evening', labelHant: '夜校', labelHans: '夜校', value: 'EVENING' },
  ];

  // Religion options (kept but not used in UI)
  const religionOptions = [
    { labelEn: 'All', labelHant: '全部', labelHans: '全部', value: 'all' },
    { labelEn: 'Catholic', labelHant: '天主教', labelHans: '天主教', value: 'CATHOLIC' },
    { labelEn: 'Protestant', labelHant: '基督教', labelHans: '基督教', value: 'PROTESTANT' },
    { labelEn: 'Buddhist', labelHant: '佛教', labelHans: '佛教', value: 'BUDDHIST' },
    { labelEn: 'No Religion', labelHant: '無宗教', labelHans: '无宗教', value: 'NIL' },
  ];

  // Load unique finance types
  useEffect(() => {
    if (schools.length === 0) return;
    const uniqueFinance = [...new Set(
      schools.map(s => (s["FINANCE TYPE"] || '').trim()).filter(Boolean)
    )].sort();
    setFinanceOptions(uniqueFinance);
  }, [schools]);

  // Reset filters when modal reopens
  useEffect(() => {
    setLocalFilters({
      category: currentFilters?.category || 'all',
      finance: currentFilters?.finance || 'all',
      gender: currentFilters?.gender || 'all',
      session: currentFilters?.session || 'all',
      religion: currentFilters?.religion || 'all',
    });
  }, [currentFilters]);

  const updateFilter = (key, value) => {
    setLocalFilters(prev => ({ ...prev, [key]: value }));
  };

  const getDisplayValue = (key) => {
    const val = localFilters[key];
    if (val === 'all') return isChinese ? '全部' : 'All';

    if (key === 'category') {
      const map = {
        all: isChinese ? '全部類型' : 'All Levels',
        kindergarten: isChinese ? (isHant ? '幼稚園' : '幼稚园') : 'Kindergarten',
        primary: isChinese ? (isHant ? '小學' : '小学') : 'Primary',
        secondary: isChinese ? (isHant ? '中學' : '中学') : 'Secondary',
      };
      return map[val] || val;
    }

    if (key === 'finance' && isChinese && financeTranslate[val]) {
      return financeTranslate[val];
    }

    return val;
  };

  // Filtering logic (religion still applied)
  const filteredCount = schools.filter(school => {
    const matchesCategory = localFilters.category === 'all' ||
      (localFilters.category === 'kindergarten' && school["SCHOOL LEVEL"] === "KINDERGARTEN") ||
      (localFilters.category === 'primary' && school["SCHOOL LEVEL"] === "PRIMARY") ||
      (localFilters.category === 'secondary' && school["SCHOOL LEVEL"] === "SECONDARY");

    const matchesFinance = localFilters.finance === 'all' || school["FINANCE TYPE"] === localFilters.finance;
    const matchesGender = localFilters.gender === 'all' || school["STUDENTS GENDER"] === localFilters.gender;
    const matchesSession = localFilters.session === 'all' || school["SESSION"] === localFilters.session;
    const matchesReligion = localFilters.religion === 'all' || school["RELIGION"] === localFilters.religion;

    return matchesCategory && matchesFinance && matchesGender && matchesSession && matchesReligion;
  }).length;

  const renderOptions = (type) => {
    let options = [];

    if (type === 'category') {
      options = [
        { label: isChinese ? '全部類型' : 'All Levels', value: 'all' },
        { label: isChinese ? (isHant ? '幼稚園' : '幼稚园') : 'Kindergarten', value: 'kindergarten' },
        { label: isChinese ? (isHant ? '小學' : '小学') : 'Primary', value: 'primary' },
        { label: isChinese ? (isHant ? '中學' : '中学') : 'Secondary', value: 'secondary' },
      ];
    } else if (type === 'finance') {
      options = [{ label: isChinese ? '全部' : 'All', value: 'all' }];
      financeOptions.forEach(v => {
        const display = (isChinese && financeTranslate[v]) ? financeTranslate[v] : v;
        options.push({ label: display, value: v });
      });
    } else if (type === 'gender') {
      const genderOptions = [
        { labelEn: 'All', labelHant: '全部', labelHans: '全部', value: 'all' },
        { labelEn: 'Co-ed', labelHant: '男女校', labelHans: '男女校', value: 'CO-ED' },
        { labelEn: 'Boys', labelHant: '男校', labelHans: '男校', value: 'BOYS' },
        { labelEn: 'Girls', labelHant: '女校', labelHans: '女校', value: 'GIRLS' },
      ];
      options = genderOptions.map(opt => ({
        label: isChinese ? (isHant ? opt.labelHant : opt.labelHans) : opt.labelEn,
        value: opt.value
      }));
    } else if (type === 'session') {
      options = sessionOptions.map(opt => ({
        label: isChinese ? (isHant ? opt.labelHant : opt.labelHans) : opt.labelEn,
        value: opt.value
      }));
    } else if (type === 'religion') {
      options = religionOptions.map(opt => ({
        label: isChinese ? (isHant ? opt.labelHant : opt.labelHans) : opt.labelEn,
        value: opt.value
      }));
    }

    return options.map((item, index) => (
      <TouchableOpacity
        key={index}
        style={[styles.listItem, localFilters[type] === item.value && styles.selectedItem]}
        onPress={() => updateFilter(type, item.value)}
      >
        <Text style={[styles.listText, localFilters[type] === item.value && styles.selectedText]}>
          {item.label}
        </Text>
      </TouchableOpacity>
    ));
  };

  const handleApply = () => {
    onApplyFilters(localFilters);
    onClose();
  };

  const handleClear = () => {
    const cleared = {
      category: 'all',
      finance: 'all',
      gender: 'all',
      session: 'all',
      religion: 'all'
    };
    setLocalFilters(cleared);
    setActiveSection(null);
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>
            {isChinese ? '篩選條件' : 'Filter'}
          </Text>
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.closeButton}>✕</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content}>
          {/* Category */}
          <TouchableOpacity style={styles.filterRow} onPress={() => setActiveSection(activeSection === 'category' ? null : 'category')}>
            <Text style={styles.label}>{isChinese ? '學校類型' : 'School Level'}</Text>
            <Text style={styles.value}>{getDisplayValue('category')} ›</Text>
          </TouchableOpacity>
          {activeSection === 'category' && <View style={styles.listContainer}>{renderOptions('category')}</View>}

          {/* Finance */}
          <TouchableOpacity style={styles.filterRow} onPress={() => setActiveSection(activeSection === 'finance' ? null : 'finance')}>
            <Text style={styles.label}>{isChinese ? '資助種類' : 'Finance Type'}</Text>
            <Text style={styles.value}>{getDisplayValue('finance')} ›</Text>
          </TouchableOpacity>
          {activeSection === 'finance' && <View style={styles.listContainer}>{renderOptions('finance')}</View>}

          {/* Gender */}
          <TouchableOpacity style={styles.filterRow} onPress={() => setActiveSection(activeSection === 'gender' ? null : 'gender')}>
            <Text style={styles.label}>{isChinese ? '就讀學生性別' : 'Students Gender'}</Text>
            <Text style={styles.value}>{getDisplayValue('gender')} ›</Text>
          </TouchableOpacity>
          {activeSection === 'gender' && <View style={styles.listContainer}>{renderOptions('gender')}</View>}

          {/* Session */}
          <TouchableOpacity style={styles.filterRow} onPress={() => setActiveSection(activeSection === 'session' ? null : 'session')}>
            <Text style={styles.label}>{isChinese ? '學校授課時間' : 'Session'}</Text>
            <Text style={styles.value}>{getDisplayValue('session')} ›</Text>
          </TouchableOpacity>
          {activeSection === 'session' && <View style={styles.listContainer}>{renderOptions('session')}</View>}

          {/* Religion - Made invisible (commented out) */}
          {/*
          <TouchableOpacity style={styles.filterRow} onPress={() => setActiveSection(activeSection === 'religion' ? null : 'religion')}>
            <Text style={styles.label}>{isChinese ? '宗教' : 'Religion'}</Text>
            <Text style={styles.value}>{getDisplayValue('religion')} ›</Text>
          </TouchableOpacity>
          {activeSection === 'religion' && <View style={styles.listContainer}>{renderOptions('religion')}</View>}
          */}
        </ScrollView>

        <View style={styles.bottomBar}>
          <TouchableOpacity style={styles.clearBtn} onPress={handleClear}>
            <Text style={styles.clearText}>{isChinese ? '清除全部' : 'Clear all'}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.applyBtn} onPress={handleApply}>
            <Text style={styles.applyText}>
              {isChinese ? '顯示結果' : 'Show Results'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

// Keep the same styles as before
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  headerTitle: { fontSize: 20, fontWeight: '600' },
  closeButton: { fontSize: 28, color: '#888' },
  content: { flex: 1 },
  filterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 18,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  label: { fontSize: 16, color: '#333' },
  value: { fontSize: 16, color: '#666' },
  listContainer: { backgroundColor: '#f9f9f9' },
  listItem: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  selectedItem: { backgroundColor: '#e6f0ff' },
  listText: { fontSize: 16, color: '#333' },
  selectedText: { color: '#0066ff', fontWeight: '500' },
  bottomBar: {
    flexDirection: 'row',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  clearBtn: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    marginRight: 8,
  },
  clearText: { color: '#666', fontSize: 16 },
  applyBtn: {
    flex: 2,
    backgroundColor: '#000',
    paddingVertical: 14,
    alignItems: 'center',
    borderRadius: 8,
  },
  applyText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});