/**
 * @fileOverview Page for managing shop items.
 */
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { ShopManagerClient } from "@/components/admin/shop-manager-client";

export default function ManageShopPage() {
    return (
        <div className="space-y-6">
            <Breadcrumb>
                <BreadcrumbList>
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/admin">Admin</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/admin/coins">Coins & Rewards</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <BreadcrumbPage>Shop Manager</BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>
            
            <div>
                <h1 className="text-3xl font-bold font-headline">Manage Shop Items</h1>
                <p className="text-muted-foreground">
                    Add, edit, and manage items available for users to purchase with coins.
                </p>
            </div>
            
            <ShopManagerClient />
        </div>
    )
}
