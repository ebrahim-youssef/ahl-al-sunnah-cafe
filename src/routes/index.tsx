import { createFileRoute } from '@tanstack/react-router'
import { Footer } from '../components/Footer/Footer'
import { Header } from '../components/Header/Header'
import { InstallPrompt } from '../components/InstallPrompt/InstallPrompt'
import { About } from '../sections/About/About'
import { Contact } from '../sections/Contact/Contact'
import { Feedback } from '../sections/Feedback/Feedback'
import { Hero } from '../sections/Hero/Hero'
import { Menu } from '../sections/Menu/Menu'
import { getHomePage } from '../server/home.functions'

export const Route = createFileRoute('/')({
  loader: () => getHomePage(),
  component: HomePage,
})

function HomePage() {
  const { menu, cafeDetails } = Route.useLoaderData()
  return (
    <>
      <Header cafeDetails={cafeDetails} />
      <main>
        <Hero cafeDetails={cafeDetails} />
        <Menu menu={menu} />
        <About />
        <Feedback />
        <Contact cafeDetails={cafeDetails} />
      </main>
      <Footer cafeDetails={cafeDetails} />
      <InstallPrompt />
    </>
  )
}
