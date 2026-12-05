import { createFileRoute } from '@tanstack/react-router'
import { Footer } from '../components/Footer/Footer'
import { Header } from '../components/Header/Header'
import { InstallPrompt } from '../components/InstallPrompt/InstallPrompt'
import { About } from '../sections/About/About'
import { Contact } from '../sections/Contact/Contact'
import { FeaturedReviews } from '../sections/FeaturedReviews/FeaturedReviews'
import { Feedback } from '../sections/Feedback/Feedback'
import { Hero } from '../sections/Hero/Hero'
import { Menu } from '../sections/Menu/Menu'
import { getHomePage } from '../server/home.functions'

export const Route = createFileRoute('/')({
  loader: () => getHomePage(),
  component: HomePage,
})

function HomePage() {
  const { menu, cafeDetails, featuredReviews } = Route.useLoaderData()
  return (
    <>
      <Header cafeDetails={cafeDetails} />
      <main>
        <Hero cafeDetails={cafeDetails} />
        <Menu menu={menu} />
        <About />
        <FeaturedReviews reviews={featuredReviews} />
        <Feedback />
        <Contact cafeDetails={cafeDetails} />
      </main>
      <Footer cafeDetails={cafeDetails} />
      <InstallPrompt />
    </>
  )
}
