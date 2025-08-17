import { 
  LayoutDashboard, 
  ShoppingCart, 
  Package, 
  Heart, 
  Settings,
  LogOut
} from "lucide-react"
import { NavLink, useLocation } from "react-router-dom"
import { useTranslation } from 'react-i18next'

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
  useSidebar
} from "@/components/ui/sidebar"

export function AppSidebar() {
  const { t } = useTranslation()
  const { state } = useSidebar()
  const location = useLocation()
  const currentPath = location.pathname
  const collapsed = state === 'collapsed'

  const isActive = (path: string) => currentPath === path

  const items = [
    { title: t("products"), url: "/dashboard/products", icon: Package },
    { title: t("orders"), url: "/dashboard/orders", icon: ShoppingCart },
    { title: t("wishlist"), url: "/dashboard/wishlist", icon: Heart },
    { title: t("settings"), url: "/dashboard/settings", icon: Settings },
  ]

  return (
    <Sidebar variant="sidebar" collapsible="icon">
      <SidebarContent>
        {/* Brand */}
        <div className="p-4 border-b">
          <div className="flex items-center space-x-2">
            <img 
              src="/lovable-uploads/5212c19c-cfae-48ed-b0ef-28330f050b59.png" 
              alt="Gourmet B2B" 
              className="h-8 w-8 flex-shrink-0"
            />
            {!collapsed && (
              <div>
                <h2 className="text-lg font-bold">
                  GOURMET<span className="text-primary">B2B</span>
                </h2>
                <p className="text-xs text-muted-foreground">{t('b2bPortal')}</p>
              </div>
            )}
          </div>
        </div>

        <SidebarGroup>
          <SidebarGroupLabel>{t('navigation')}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={isActive(item.url)}>
                    <NavLink to={item.url} end>
                      <item.icon />
                      <span>{item.title}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild>
              <a href="/store">
                <LogOut />
                <span>{t('logout')}</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}