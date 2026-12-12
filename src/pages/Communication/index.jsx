import { lazy } from 'react'
import { Megaphone } from 'lucide-react'
import TabbedModule from '../../components/common/TabbedModule'
const Board = lazy(() => import('./Board'))
const Parent = lazy(() => import('./Parent'))
const Drafts = lazy(() => import('./Drafts'))
const Events = lazy(() => import('./Events'))
const ann = () => <Board kind="announcements" />, not = () => <Board kind="notices" />, cir = () => <Board kind="circulars" />
export default function Communication() {
  return <TabbedModule module="communication" title="Communication" subtitle="Announcements, notices, parent messages and events. Delivery needs a connected SMS/WhatsApp provider — drafts only." icon={Megaphone} tabs={[
    { key: 'announcements', label: 'Announcements', component: ann }, { key: 'notices', label: 'Notices', component: not }, { key: 'circulars', label: 'Circulars', component: cir },
    { key: 'parent', label: 'Parent Communication', component: Parent }, { key: 'drafts', label: 'SMS / WhatsApp Drafts', component: Drafts }, { key: 'events', label: 'Events & Calendar', component: Events },
  ]} />
}
