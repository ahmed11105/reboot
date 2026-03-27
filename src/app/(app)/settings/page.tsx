"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getProfile, updateProfile, getStats, resetAllData } from "@/lib/store";
import { getCurrentPosition } from "@/lib/gps";
import { Settings, User, MapPin, RotateCcw, Loader2, Check } from "lucide-react";

export default function SettingsPage() {
  const [name, setName] = useState("");
  const [homeLat, setHomeLat] = useState("");
  const [homeLng, setHomeLng] = useState("");
  const [locating, setLocating] = useState(false);
  const [showReset, setShowReset] = useState(false);

  useEffect(() => {
    const p = getProfile();
    setName(p.displayName);
    if (p.homeLocation) {
      setHomeLat(p.homeLocation.lat.toFixed(6));
      setHomeLng(p.homeLocation.lng.toFixed(6));
    }
  }, []);

  function saveName() {
    if (name.trim()) updateProfile({ displayName: name.trim() });
  }

  async function updateLocation() {
    setLocating(true);
    try {
      const pos = await getCurrentPosition();
      updateProfile({ homeLocation: { lat: pos.lat, lng: pos.lng } });
      setHomeLat(pos.lat.toFixed(6));
      setHomeLng(pos.lng.toFixed(6));
    } catch { /* ignore */ }
    setLocating(false);
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold flex items-center gap-2">
        <Settings className="h-5 w-5" /> Settings
      </h1>

      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-sm"><User className="h-4 w-4 inline mr-2" />Name</CardTitle></CardHeader>
        <CardContent className="flex gap-2">
          <Input value={name} onChange={(e) => setName(e.target.value)} className="flex-1" />
          <Button size="sm" onClick={saveName}>Save</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-sm"><MapPin className="h-4 w-4 inline mr-2" />Home Location</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          <p className="text-xs text-muted-foreground">{homeLat && homeLng ? `${homeLat}, ${homeLng}` : "Not set"}</p>
          <Button variant="outline" className="w-full" onClick={updateLocation} disabled={locating}>
            {locating ? <Loader2 className="h-4 w-4 animate-spin" /> : <><MapPin className="h-4 w-4 mr-2" /> Update location</>}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4">
          <p className="text-sm font-medium">About Reboot</p>
          <p className="text-xs text-muted-foreground mt-1">
            Claim land by walking. Build structures. Grow creatures. Compete with friends.
            All data stored locally on your device.
          </p>
        </CardContent>
      </Card>

      <Card className="border-red-500/20">
        <CardContent className="p-4">
          {showReset ? (
            <div className="space-y-2">
              <p className="text-sm text-red-400">Delete all progress?</p>
              <div className="flex gap-2">
                <Button variant="destructive" size="sm" onClick={() => { resetAllData(); window.location.reload(); }}>Yes, reset</Button>
                <Button variant="outline" size="sm" onClick={() => setShowReset(false)}>Cancel</Button>
              </div>
            </div>
          ) : (
            <Button variant="ghost" className="w-full text-muted-foreground hover:text-red-400" onClick={() => setShowReset(true)}>
              <RotateCcw className="h-4 w-4 mr-2" /> Reset all data
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
