import { lazy } from 'react'
import { Settings as Cog } from 'lucide-react'
import TabbedModule from '../../components/common/TabbedModule'
import CrudPage from '../../components/common/CrudPage'
const P = lazy(() => import('./Panels'))
const D = lazy(() => import('./DataPanels'))
const Basic = lazy(() => import('../Academics/Basic'))
const m = (C, kind) => () => <C kind={kind} />
const sections = () => <CrudPage module="settings" title="Sections" singular="Section" collection="sections" exportName="sections" columns={[{ key: 'name', label: 'Section' }, { key: 'status', label: 'Status', type: 'badge' }]} fields={[{ name: 'name', label: 'Section Name', required: true, maxLength: 3, section: 'Section' }, { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'], default: 'Active', required: true, section: 'Section' }]} />
const users = () => <CrudPage module="settings" title="Users" singular="User" collection="users" exportName="users" idLabel="username" columns={[{ key: 'name', label: 'Name' }, { key: 'username', label: 'Username', type: 'mono' }, { key: 'email', label: 'Email' }, { key: 'designation', label: 'Designation' }, { key: 'role', label: 'Role' }, { key: 'status', label: 'Status', type: 'badge' }]} filters={[{ key: 'role', label: 'Role' }, { key: 'status', label: 'Status' }]}
  transform={(rows) => { const r = Object.fromEntries(JSON.parse(localStorage.getItem('serp_roles') || 'null')?.map((x) => [x.id, x.name]) || []); return rows.map((u) => ({ ...u, role: r[u.roleId] || u.roleId })) }}
  fields={[{ name: 'name', label: 'Full Name', required: true, section: 'User' }, { name: 'username', label: 'Username', required: true, section: 'User' }, { name: 'email', label: 'Email', type: 'email', required: true, section: 'User' }, { name: 'designation', label: 'Designation', section: 'User' }, { name: 'roleId', label: 'Role', type: 'select', ref: 'roles', optLabel: (r) => r.name, required: true, section: 'Access' }, { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'], default: 'Active', required: true, section: 'Access' }]}
  beforeDelete={(u) => { if (u.id === JSON.parse(localStorage.getItem('serp_settings') || '{}').currentUserId) throw new Error('You cannot delete the user you are logged in as') }} />
const classcfg = () => <div className="space-y-3"><Basic kind="classes" /><h3 className="text-sm font-semibold text-navy-800">Section master</h3>{sections()}</div>
const year = () => <div className="space-y-3"><P kind="currentYear" /><Basic kind="year" /></div>
export default function Settings() {
  return <TabbedModule module="settings" title="Settings & Administration" subtitle="School profile, users, roles, configuration and data management" icon={Cog} tabs={[
    { key: 'profile', label: 'School Profile', component: m(P, 'profile') }, { key: 'year', label: 'Academic Year', component: year }, { key: 'users', label: 'User Management', component: users }, { key: 'roles', label: 'Roles & Permissions', component: m(P, 'roles') },
    { key: 'classes', label: 'Class Configuration', component: classcfg }, { key: 'fees', label: 'Fee Configuration', component: m(P, 'fees') }, { key: 'numbering', label: 'Receipt / Invoice Numbering', component: m(P, 'numbering') }, { key: 'modes', label: 'Payment Modes', component: m(P, 'modes') },
    { key: 'notifications', label: 'Notification Settings', component: m(P, 'notifications') }, { key: 'data', label: 'Data Management', component: m(D, 'data') }, { key: 'import', label: 'JSON Import / Export', component: m(D, 'import') }, { key: 'backup', label: 'Backup & Restore', component: m(D, 'backup') },
  ]} />
}
