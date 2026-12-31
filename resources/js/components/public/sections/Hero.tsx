import { SiteSetting } from "@/types/site-settings"
import { Card } from "../../ui/card";
import { ArrowRight, Badge } from "lucide-react";
import Image from "../../ui/Image";
import { Link } from "@inertiajs/react";
import { Button } from "../../ui/button";
import productRoutes from '@/routes/products';
import visitBookings from "@/routes/visit-bookings";

type Props = {
  siteSettings: SiteSetting;
};

const Hero = ({ siteSettings }: Props) => {

  return (
    <main>
      <Card className="p-0 rounded-lg sm:rounded-2xl md:rounded-3xl shadow-none border-none ">
        <div className="flex flex-col md:flex-row ">
          {/* left  */}
          <div className="p-4 md:p-8 lg:p-12 md:w-[50%] h-full z-10">

            {/* tagline  */}
            <div className="w-fit rounded-full px-2 md:px-4 py-1 md:py-2 text-xs md:text-sm text-primary bg-primary-foreground font-bold ">
              {siteSettings.tagline}
            </div>

            {/* hero title  */}
            <h1 className="mt-8 text-4xl md:text-5xl lg:text-5xl xl:text-6xl text-primary font-extrabold font-anton tracking-tight leading-[1.05]">{siteSettings.hero_title}</h1>

            {/* hero subtitle  */}
            <div className="mt-6 text-foreground">
              <p>
                {siteSettings.hero_subtitle}
              </p>
            </div>


            {/* actions buttons  */}
            <div className="w-full mt-8 flex flex-col md:flex-row gap-6 flex-wrap">
              <div className='w-full md:w-fit'>
                <Link href={visitBookings.create()}>
                  <Button variant="default" size="lg" className='cursor-pointer w-full'>
                    Book a farm visit <ArrowRight />
                  </Button>
                </Link>
              </div>

              <div className='w-full md:w-fit'>
                <Link href={productRoutes.index().url}>
                  <Button variant="outline" size="lg" className='cursor-pointer w-full border-2 border-secondary md:border-border md:border hover:bg-accent/50 '>
                    Explore products
                  </Button>
                </Link>
              </div>
            </div>

          </div>


          {/* hero image */}
          <div className="md:w-[50%] cursor-pointer relative -mt-30 md:mt-0 overflow-hidden">
            <Image
              src={siteSettings.hero_image ?? undefined}
              alt={siteSettings.farm_name}
              loading="eager"
              fetchPriority="high"
              className="h-full w-full shrink-0 rounded-b-lg sm:rounded-b-2xl md:rounded-bl-none md:rounded-r-3xl "
              imgProps={{
                className: "object-cover"
              }}
              fallback={
                <div className="size-full bg-muted" />
              }
            />
            {/* Gradient overlay */}
            <div className="md:hidden absolute inset-0 pointer-events-none bg-[linear-gradient(to_bottom,var(--card)_0%,var(--card)_15%,transparent_50%)]" />

          </div>

        </div>
      </Card>
    </main>
  )
}

export default Hero