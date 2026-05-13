"use client";

import { useState, useEffect } from "react";
import { Shell } from "@/components/layout/Shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  MapPin, 
  Plus, 
  Trash2, 
  Building2, 
  Fingerprint,
  Download
} from "lucide-react";
import { ShippingCity } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";

const DEFAULT_COMPANY = "BLINK COMMERCE PRIVATE LIMITED";
const DEFAULT_GSTIN = "27AAFCG9846E1ZB";

export default function ShippingCitiesPage() {
  const { toast } = useToast();
  const [cities, setCities] = useState<ShippingCity[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [useDefault, setUseDefault] = useState(false);
  const [newCity, setNewCity] = useState({
    name: "",
    companyName: "",
    address: "",
    gstin: ""
  });
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("shipping_cities");
    if (saved) setCities(JSON.parse(saved));
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem("shipping_cities", JSON.stringify(cities));
    }
  }, [cities, isLoaded]);

  const handleDefaultToggle = (checked: boolean) => {
    setUseDefault(checked);
    if (checked) {
      setNewCity(prev => ({
        ...prev,
        companyName: DEFAULT_COMPANY,
        gstin: DEFAULT_GSTIN
      }));
    }
  };

  const handleAddCity = () => {
    if (!newCity.name || !newCity.companyName || !newCity.gstin) {
      toast({
        title: "Missing Information",
        description: "Please fill in City Name, Company Name and GSTIN.",
        variant: "destructive"
      });
      return;
    }

    const cityToAdd: ShippingCity = {
      id: Math.random().toString(36).substr(2, 9),
      ...newCity
    };

    setCities([cityToAdd, ...cities]);
    setIsAdding(false);
    setUseDefault(false);
    setNewCity({ name: "", companyName: "", address: "", gstin: "" });
    toast({ title: "City Added", description: `${cityToAdd.name} registered successfully.` });
  };

  const deleteCity = (id: string) => {
    setCities(cities.filter(s => s.id !== id));
  };

  return (
    <Shell>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold tracking-tight font-headline">Shipping Cities</h2>
            <p className="text-muted-foreground">Manage warehouse locations and billing details.</p>
          </div>
          <div className="flex gap-2 no-print">
            <Button variant="outline" onClick={() => window.print()}>
              <Download className="w-4 h-4 mr-2" /> Download List
            </Button>
            <Button onClick={() => setIsAdding(!isAdding)} className="bg-primary hover:bg-primary/90">
              {isAdding ? "Cancel" : <><Plus className="w-4 h-4 mr-2" /> Add City</>}
            </Button>
          </div>
        </div>

        {isAdding && (
          <Card className="border-none shadow-lg bg-accent/5 animate-in slide-in-from-top duration-300 no-print">
            <CardHeader>
              <CardTitle>Register Warehouse Location</CardTitle>
              <CardDescription>Enter billing and location details for the city.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-2">
                <div className="md:col-span-2 flex items-center space-x-2 mb-2">
                  <Checkbox 
                    id="use-default" 
                    checked={useDefault} 
                    onCheckedChange={(checked) => handleDefaultToggle(checked as boolean)}
                  />
                  <Label htmlFor="use-default" className="text-sm cursor-pointer font-bold text-primary">
                    Use Default Blinkit Details (Blink Commerce Pvt Ltd)
                  </Label>
                </div>
                
                <div className="space-y-2">
                  <Label>City Name</Label>
                  <Input 
                    value={newCity.name}
                    onChange={(e) => setNewCity({...newCity, name: e.target.value})}
                    placeholder="e.g. Mumbai"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Company Name</Label>
                  <Input 
                    value={newCity.companyName}
                    onChange={(e) => setNewCity({...newCity, companyName: e.target.value})}
                    placeholder="Warehouse Entity Name"
                  />
                </div>
                <div className="space-y-2">
                  <Label>GSTIN Number</Label>
                  <Input 
                    value={newCity.gstin}
                    onChange={(e) => setNewCity({...newCity, gstin: e.target.value})}
                    placeholder="27AAAAA0000A1Z5"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Address</Label>
                  <Textarea 
                    value={newCity.address}
                    onChange={(e) => setNewCity({...newCity, address: e.target.value})}
                    placeholder="Full warehouse address..."
                    className="h-10"
                  />
                </div>
                <div className="md:col-span-2 flex justify-end pt-4">
                  <Button onClick={handleAddCity} className="bg-primary font-bold">Save Shipping City</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {cities.length > 0 ? (
            cities.map((city) => (
              <Card key={city.id} className="border-none shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity no-print">
                  <Button variant="ghost" size="icon" onClick={() => deleteCity(city.id)} className="text-destructive h-8 w-8">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-2 text-primary">
                    <MapPin className="w-5 h-5" />
                    <CardTitle className="text-lg">{city.name}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4 text-sm">
                  <div className="space-y-1">
                    <p className="flex items-center gap-2 text-muted-foreground">
                      <Building2 className="w-3 h-3" /> {city.companyName}
                    </p>
                    <p className="flex items-center gap-2 text-muted-foreground">
                      <Fingerprint className="w-3 h-3" /> GST: {city.gstin}
                    </p>
                  </div>
                  <div className="pt-2 border-t">
                    <p className="text-[10px] text-muted-foreground uppercase font-bold mb-1">Address</p>
                    <p className="text-xs leading-relaxed">{city.address}</p>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="col-span-full py-12 text-center text-muted-foreground bg-muted/20 rounded-xl border border-dashed">
              No shipping cities registered. Add your warehouse locations to start creating ROs.
            </div>
          )}
        </div>
      </div>
    </Shell>
  );
}
