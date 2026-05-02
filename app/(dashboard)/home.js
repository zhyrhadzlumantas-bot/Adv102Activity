import { onAuthStateChanged, signOut } from 'firebase/auth';
import { useEffect, useState } from 'react';
import {
  Dimensions, Modal,
  ScrollView, StatusBar,
  StyleSheet,
  Text, TextInput, TouchableOpacity,
  View
} from 'react-native';
import { auth } from '../../firebase';

const { width } = Dimensions.get('window');
const IS_WIDE = width >= 820;

// ── Colors ────────────────────────────────────────────────────────────
const C = {
  bg: '#f5f0e8',
  sidebar: '#ffffff',
  card: '#ffffff',
  active: '#f0e8de',
  border: '#e5ddd4',
  text: '#2a2218',
  muted: '#7a6f65',
  light: '#a89f96',
  accent: '#c4956a',
  blue: '#2D72F3',
  red: '#e05a3a',
  header: '#ffffff',
};

// ── Sample customer data ───────────────────────────────────────────────
const CUSTOMERS = [
];

// ── Nav items ─────────────────────────────────────────────────────────
const NAV = [
  { id: 'dashboard', label: 'Dashboard', children: null },
  {
    id: 'sales', label: 'Sales', children: [
      { id: 'customers', label: 'Customers' },
      { id: 'products', label: 'Products and Services' },
      { id: 'overview', label: 'Sales Overview' },
    ]
  },
  { id: 'expense', label: 'Expense Manager', children: [] },
  { id: 'accounting', label: 'Accounting', children: [] },
  { id: 'automation', label: 'Automation', children: [] },
  { id: 'taxes', label: 'Taxes', children: [] },
];

// ── Sidebar Nav Item ─────────────────────────────────────────────────
function NavItem({ item, expanded, activeChild, onPress, onChildPress }) {
  const hasChildren = item.children && item.children.length > 0;
  return (
    <View>
      <TouchableOpacity
        style={[styles.navItem, expanded && styles.navItemExpanded]}
        onPress={() => onPress(item.id)}
        activeOpacity={0.7}
      >
        <Text style={styles.navIcon}>{item.icon}</Text>
        <Text style={[styles.navLabel, expanded && styles.navLabelActive]}>{item.label}</Text>
        {hasChildren && (
          <Text style={[styles.navChevron, expanded && styles.navChevronOpen]}>›</Text>
        )}
        {item.children && item.children.length === 0 && (
          <Text style={styles.navChevron}>›</Text>
        )}
      </TouchableOpacity>
      {hasChildren && expanded &&
        item.children.map((child) => (
          <TouchableOpacity
            key={child.id}
            style={[styles.navChild, activeChild === child.id && styles.navChildActive]}
            onPress={() => onChildPress(child.id)}
            activeOpacity={0.7}
          >
            <Text style={[styles.navChildLabel, activeChild === child.id && styles.navChildLabelActive]}>
              {child.label}
            </Text>
          </TouchableOpacity>
        ))
      }
    </View>
  );
}

// ── Table Row ─────────────────────────────────────────────────────────
function TableRow({ item, index }) {
  return (
    <View style={[styles.tableRow, index % 2 === 0 && styles.tableRowEven]}>
      <Text style={[styles.tableCell, styles.cellCompany]}>{item.company}</Text>
      <Text style={[styles.tableCell, styles.cellContact]}>{item.contact}</Text>
      <Text style={[styles.tableCell, styles.cellEmail]}>{item.email}</Text>
    </View>
  );
}

// ── Main Component ────────────────────────────────────────────────────
export default function HomeScreen() {
  const [user, setUser] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(IS_WIDE);
  const [expandedNav, setExpandedNav] = useState('sales');
  const [activeChild, setActiveChild] = useState('customers');
  const [search, setSearch] = useState('');
  const [showSignOut, setShowSignOut] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUser(u));
    return unsub;
  }, []);

  const handleSignOut = async () => {
    try { await signOut(auth); }
    catch (e) { console.error(e); }
    finally { setShowSignOut(false); }
  };

  const filtered = CUSTOMERS.filter(
    (c) =>
      c.company.toLowerCase().includes(search.toLowerCase()) ||
      c.contact.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase())
  );

  const displayName = user?.displayName || user?.email?.split('@')[0] || 'User';
  const initials = displayName.slice(0, 2).toUpperCase();

  const toggleNav = (id) => setExpandedNav((prev) => (prev === id ? null : id));

  // ── Sidebar ──────────────────────────────────────────────────────────
  const Sidebar = () => (
    <View style={styles.sidebar}>

      {/* Nav */}
      <ScrollView style={styles.navScroll} showsVerticalScrollIndicator={false}>
        {NAV.map((item) => (
          <NavItem
            key={item.id}
            item={item}
            expanded={expandedNav === item.id}
            activeChild={activeChild}
            onPress={toggleNav}
            onChildPress={setActiveChild}
          />
        ))}
      </ScrollView>

      {/* User profile bottom */}
      <TouchableOpacity
        style={styles.userRow}
        onPress={() => setShowSignOut(true)}
        activeOpacity={0.8}
      >
        <View style={styles.userAvatar}>
          <Text style={styles.userAvatarText}>{initials}</Text>
        </View>
        <Text style={styles.userName} numberOfLines={1}>{displayName}</Text>
        <Text style={styles.userChevron}>⌄</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={C.bg} />

      {/* ── Sign Out Modal ── */}
      <Modal transparent animationType="fade" visible={showSignOut} onRequestClose={() => setShowSignOut(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalEmoji}>🚪</Text>
            <Text style={styles.modalTitle}>Sign Out</Text>
            <Text style={styles.modalMsg}>Are you sure you want to sign out?</Text>
            <View style={styles.modalBtns}>
              <TouchableOpacity style={styles.modalCancel} onPress={() => setShowSignOut(false)} activeOpacity={0.8}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalConfirm} onPress={handleSignOut} activeOpacity={0.8}>
                <Text style={styles.modalConfirmText}>Sign Out</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ── Mobile sidebar overlay ── */}
      {!IS_WIDE && sidebarOpen && (
        <TouchableOpacity
          style={styles.overlay}
          onPress={() => setSidebarOpen(false)}
          activeOpacity={1}
        />
      )}

      <View style={styles.layout}>
        {/* Sidebar */}
        {(IS_WIDE || sidebarOpen) && <Sidebar />}

        {/* Main */}
        <View style={styles.main}>
          {/* Top bar */}
          <View style={styles.topBar}>
            <View style={styles.topBarLeft}>
              {!IS_WIDE && (
                <TouchableOpacity
                  style={styles.hamburger}
                  onPress={() => setSidebarOpen((v) => !v)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.hamburgerIcon}>☰</Text>
                </TouchableOpacity>
              )}
              {/* Breadcrumb */}
              <TouchableOpacity style={styles.backBtn} activeOpacity={0.7}>
                <Text style={styles.backIcon}>‹ ‹</Text>
              </TouchableOpacity>
              <Text style={styles.breadcrumb}>
                <Text style={styles.breadcrumbLink}>Sales</Text>
                <Text style={styles.breadcrumbSep}>  ›  </Text>
                <Text style={styles.breadcrumbCurrent}>Customers</Text>
              </Text>
            </View>
            <View style={styles.topBarRight}>
              <View style={styles.searchBar}>
                <Text style={styles.searchIcon}>⌕</Text>
                <TextInput
                  style={styles.searchInput}
                  placeholder="Search here..."
                  placeholderTextColor={C.light}
                  value={search}
                  onChangeText={setSearch}
                />
              </View>
            </View>
          </View>

          {/* Content */}
          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            {/* Page heading */}
            <Text style={styles.pageTitle}>Customers List</Text>

            {/* Action bar */}
            <View style={styles.actionBar}>
              <View style={styles.actionSearch}>
                <Text style={styles.actionSearchIcon}>⌕</Text>
                <TextInput
                  style={styles.actionSearchInput}
                  placeholder="Search here..."
                  placeholderTextColor={C.light}
                  value={search}
                  onChangeText={setSearch}
                />
              </View>
              <View style={styles.actionBtns}>
                <TouchableOpacity style={styles.actionBtn} activeOpacity={0.7}>
                  <Text style={styles.actionBtnIcon}>⊟</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionBtn} activeOpacity={0.7}>
                  <Text style={styles.actionBtnIcon}>⊞</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionBtn} activeOpacity={0.7}>
                  <Text style={styles.actionBtnIcon}>↑</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.actionBtn, { backgroundColor: C.red + '18', borderColor: C.red + '44' }]} activeOpacity={0.7}>
                  <Text style={[styles.actionBtnIcon, { color: C.red }]}>🗑</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Table */}
            <View style={styles.table}>
              {/* Header */}
              <View style={styles.tableHeader}>
                <Text style={[styles.tableHeaderCell, styles.cellCompany]}>Company Name</Text>
                <Text style={[styles.tableHeaderCell, styles.cellContact]}>Primary Contact Person</Text>
                <Text style={[styles.tableHeaderCell, styles.cellEmail]}>Email</Text>
              </View>
              {/* Rows */}
              {filtered.map((item, index) => (
                <TableRow key={item.id} item={item} index={index} />
              ))}
            </View>

            {/* Pagination footer */}
            <View style={styles.pagination}>
              <View style={styles.pageSize}>
                <Text style={styles.pageSizeText}>25</Text>
                <Text style={styles.pageSizeChev}>⌄</Text>
              </View>
              <Text style={styles.paginationInfo}>
                Showing 1 to 25 of {filtered.length} entries
              </Text>
            </View>

            <View style={{ height: 24 }} />
          </ScrollView>
        </View>
      </View>
    </View>
  );
}

const SIDEBAR_W = 220;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  layout: { flex: 1, flexDirection: 'row' },

  // ── Sidebar
  sidebar: {
    width: SIDEBAR_W,
    backgroundColor: C.sidebar,
    borderRightWidth: 1,
    borderRightColor: C.border,
    paddingTop: 0,
    position: IS_WIDE ? 'relative' : 'absolute',
    top: 0, bottom: 0, left: 0, zIndex: 100,
  },
  sidebarLogo: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    padding: 20, paddingBottom: 16,
    borderBottomWidth: 1, borderBottomColor: C.border,
  },
  logoMark: {
    width: 30, height: 30, borderRadius: 8,
    backgroundColor: C.text, justifyContent: 'center', alignItems: 'center',
  },
  logoMarkText: { color: C.accent, fontSize: 14, fontWeight: '700' },
  logoText: { fontSize: 15, fontWeight: '700', color: C.text },
  navScroll: { flex: 1, paddingTop: 8 },

  navItem: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 10,
    marginHorizontal: 8, borderRadius: 8,
    marginBottom: 2, gap: 10,
  },
  navItemExpanded: { backgroundColor: C.active },
  navIcon: { fontSize: 15, width: 20, textAlign: 'center' },
  navLabel: { flex: 1, fontSize: 13.5, color: C.muted, fontWeight: '500' },
  navLabelActive: { color: C.text, fontWeight: '600' },
  navChevron: { fontSize: 18, color: C.light, lineHeight: 18 },
  navChevronOpen: { transform: [{ rotate: '90deg' }] },

  navChild: {
    paddingHorizontal: 16, paddingVertical: 9,
    marginHorizontal: 8, marginLeft: 40, borderRadius: 8, marginBottom: 1,
  },
  navChildActive: { backgroundColor: C.active },
  navChildLabel: { fontSize: 13, color: C.muted },
  navChildLabelActive: { color: C.text, fontWeight: '600' },

  userRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    padding: 16, borderTopWidth: 1, borderTopColor: C.border,
  },
  userAvatar: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: C.accent, justifyContent: 'center', alignItems: 'center',
  },
  userAvatarText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  userName: { flex: 1, fontSize: 13, fontWeight: '600', color: C.text },
  userChevron: { fontSize: 13, color: C.light },

  // ── Overlay (mobile)
  overlay: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: '#00000044', zIndex: 90,
  },

  // ── Main content
  main: { flex: 1 },

  topBar: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: C.header, borderBottomWidth: 1, borderBottomColor: C.border,
    paddingHorizontal: 20, paddingVertical: 12, gap: 12,
  },
  topBarLeft: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  topBarRight: {},
  hamburger: { padding: 4 },
  hamburgerIcon: { fontSize: 20, color: C.text },
  backBtn: {
    backgroundColor: C.bg, borderRadius: 6, borderWidth: 1,
    borderColor: C.border, paddingHorizontal: 8, paddingVertical: 4,
  },
  backIcon: { fontSize: 12, color: C.muted, letterSpacing: -2 },
  breadcrumb: { fontSize: 13 },
  breadcrumbLink: { color: C.muted },
  breadcrumbSep: { color: C.light },
  breadcrumbCurrent: { color: C.text, fontWeight: '600' },

  searchBar: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: C.bg, borderRadius: 8, borderWidth: 1,
    borderColor: C.border, paddingHorizontal: 10, paddingVertical: 7,
    minWidth: 180,
  },
  searchIcon: { fontSize: 14, color: C.light, marginRight: 6 },
  searchInput: { fontSize: 13, color: C.text, minWidth: 120 },

  // ── Content
  content: { flex: 1, padding: 24 },
  pageTitle: {
    fontSize: 22, fontWeight: '700', color: C.text, marginBottom: 20,
  },

  // Action bar
  actionBar: {
    flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 0,
  },
  actionSearch: {
    flex: 1, flexDirection: 'row', alignItems: 'center',
    backgroundColor: C.card, borderRadius: 8, borderWidth: 1,
    borderColor: C.border, paddingHorizontal: 12, paddingVertical: 8,
  },
  actionSearchIcon: { fontSize: 14, color: C.light, marginRight: 8 },
  actionSearchInput: { flex: 1, fontSize: 13, color: C.text },
  actionBtns: { flexDirection: 'row', gap: 8 },
  actionBtn: {
    backgroundColor: C.card, borderRadius: 8, borderWidth: 1,
    borderColor: C.border, width: 38, height: 38,
    justifyContent: 'center', alignItems: 'center',
  },
  actionBtnIcon: { fontSize: 15, color: C.muted },

  // Table
  table: {
    backgroundColor: C.card, borderRadius: 12, borderWidth: 1,
    borderColor: C.border, overflow: 'hidden', marginTop: 16,
  },
  tableHeader: {
    flexDirection: 'row', backgroundColor: '#f0ebe3',
    borderBottomWidth: 1, borderBottomColor: C.border,
    paddingVertical: 12, paddingHorizontal: 16,
  },
  tableHeaderCell: {
    fontSize: 12.5, fontWeight: '700', color: C.muted,
    textTransform: 'uppercase', letterSpacing: 0.5,
  },
  tableRow: {
    flexDirection: 'row', paddingVertical: 13, paddingHorizontal: 16,
    borderBottomWidth: 1, borderBottomColor: C.border,
  },
  tableRowEven: { backgroundColor: '#faf8f5' },
  tableCell: { fontSize: 13.5, color: C.text },

  cellCompany: { flex: 2 },
  cellContact: { flex: 2 },
  cellEmail: { flex: 3, color: C.muted },

  // Pagination
  pagination: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingVertical: 14, paddingHorizontal: 16,
    borderTopWidth: 1, borderTopColor: C.border,
    backgroundColor: C.card, borderBottomLeftRadius: 12, borderBottomRightRadius: 12,
    marginTop: -1,
    borderWidth: 1, borderColor: C.border,
  },
  pageSize: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: C.bg, borderRadius: 6, borderWidth: 1,
    borderColor: C.border, paddingHorizontal: 10, paddingVertical: 5,
  },
  pageSizeText: { fontSize: 13, color: C.text, fontWeight: '600' },
  pageSizeChev: { fontSize: 11, color: C.muted },
  paginationInfo: { fontSize: 13, color: C.muted },

  // Modal
  modalOverlay: {
    flex: 1, backgroundColor: '#00000055',
    justifyContent: 'center', alignItems: 'center', padding: 32,
  },
  modalBox: {
    width: '100%', maxWidth: 320, backgroundColor: C.card, borderRadius: 20,
    padding: 28, alignItems: 'center', borderWidth: 1, borderColor: C.border,
    shadowColor: '#2a2218', shadowOpacity: 0.15, shadowRadius: 20, elevation: 12,
  },
  modalEmoji: { fontSize: 34, marginBottom: 12 },
  modalTitle: { fontSize: 20, fontWeight: '700', color: C.text, marginBottom: 8 },
  modalMsg: { fontSize: 14, color: C.muted, textAlign: 'center', marginBottom: 24 },
  modalBtns: { flexDirection: 'row', gap: 12, width: '100%' },
  modalCancel: {
    flex: 1, backgroundColor: C.bg, borderRadius: 10, borderWidth: 1,
    borderColor: C.border, padding: 13, alignItems: 'center',
  },
  modalCancelText: { color: C.muted, fontWeight: '600', fontSize: 14 },
  modalConfirm: {
    flex: 1, backgroundColor: C.red, borderRadius: 10, padding: 13, alignItems: 'center',
  },
  modalConfirmText: { color: '#fff', fontWeight: '700', fontSize: 14 },
});
