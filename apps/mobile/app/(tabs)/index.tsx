import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native'
import { useApp } from '../../src/context/AppContext'

export default function TodayScreen() {
  const { tasks } = useApp()

  const todayLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric',
  })

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Today</Text>
          <Text style={styles.date}>{todayLabel}</Text>
        </View>
        <TouchableOpacity style={styles.addBtn}>
          <Text style={styles.addBtnText}>+</Text>
        </TouchableOpacity>
      </View>

      {tasks.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>No tasks today</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.list}>
          {tasks.map((t, i) => (
            <View key={i} style={styles.taskRow}>
              <Text style={styles.taskTitle}>{t.title}</Text>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  title: { fontSize: 42, fontWeight: '700', letterSpacing: 0.2 },
  date: { fontSize: 16, color: '#8E8E93', marginTop: 2 },
  addBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  addBtnText: { fontSize: 32, fontWeight: '300', color: '#000', lineHeight: 36 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: { fontSize: 17, color: '#8E8E93' },
  list: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 32 },
  taskRow: { paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#E5E5EA' },
  taskTitle: { fontSize: 17 },
})
