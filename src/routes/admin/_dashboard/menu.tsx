import { createFileRoute } from '@tanstack/react-router'
import { DashboardPage } from '../../../components/Dashboard/DashboardPage'
import { MenuEditor } from '../../../components/Dashboard/MenuEditor/MenuEditor'
import { getMenuForEditing } from '../../../server/menu.functions'

export const Route = createFileRoute('/admin/_dashboard/menu')({
  loader: () => getMenuForEditing(),
  component: MenuPage,
})

function MenuPage() {
  const menu = Route.useLoaderData()
  return (
    <DashboardPage title="المنيو">
      <MenuEditor menu={menu} />
    </DashboardPage>
  )
}
