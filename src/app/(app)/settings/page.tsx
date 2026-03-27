"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getProfile, updateProfile, setHomeLocation, resetAllData } from "@/lib/store";
import { getCurrentPosition, isGpsAvailable } from "@/lib/gps";
import { UserProfile } from "@/types";
import { Settings, MapPin, User, RotateCcw, Loader2, Check, Shield } from "lucide-react";

export default function SettingsPage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [name, setName] = useState("");
  const [locating, setLocating] = useState(false);
  const [locStatus, setLocStatus] = useState("");
  const [showReset, setShowReset] = useState(false);

  useEffect(() => {
    const p = getProfile();
    setProfile(p);
    setName(p.displayName);
  }, []);

  function handleNameSave() {
    if (!name.trim()) return;
    updateProfile({ displayName: name.trim() });
    setProfile(getProfile());
  }

  async function handleUpdateLocation() {
    setLocating(true);
    setLocStatus("");
    try {
      const pos = await getCurrentPosition();
      setHomeLocation(pos.lat, pos.lng);
      setProfile(getProfile());
      setLocStatus("Home location updated!");
    } catch {
      setLocStatus("Couldn't get location. Make sure GPS is enabled.");
    }
    setLocating(false);
  }

  function handleReset() {
    resetAllData();
    window.location.reload();
  }

  if (!profile) return null;

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold flex items-center gap-2">
        <Settings className="h-5 w-5 text-muted-foreground" />
        Settings
      </h1>

      {/* Name */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <User className="h-4 w-4" />
            Display Name
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex gap-2">
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleNameSave()}
              className="flex-1"
            />
            <Button size="sm" onClick={handleNameSave} disabled={name.trim() === profile.displayName}>
              Save
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Home Location */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <MapPin className="h-4 w-4" />
            Home Location
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {profile.homeLocationSet ? (
            <div className="flex items-center gap-2 text-sm">
              <Check className="h-4 w-4 text-emerald-400" />
              <span className="text-muted-foreground">
                Home base set ({profile.homeLocation?.lat.toFixed(4)}, {profile.homeLocation?.lng.toFixed(4)})
              </span>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Not set yet. Required for GPS-verified outdoor quests.
            </p>
          )}

          <Button
            variant="outline"
            className="w-full"
            onClick={handleUpdateLocation}
            disabled={locating}
          >
            {locating ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Locating...
              </>
            ) : (
              <>
                <MapPin className="h-4 w-4 mr-2" />
                {profile.homeLocationSet ? "Update" : "Set"} home location
              </>
            )}
          </Button>

          {locStatus && (
            <p className={`text-xs ${locStatus.includes("updated") ? "text-emerald-400" : "text-red-400"}`}>
              {locStatus}
            </p>
          )}

          <div className="flex items-start gap-2 text-xs text-muted-foreground">
            <Shield className="h-3.5 w-3.5 mt-0.5 shrink-0" />
            <span>Your location is stored only on this device. Nothing is sent anywhere.</span>
          </div>
        </CardContent>
      </Card>

      {/* About */}
      <Card>
        <CardContent className="p-4 space-y-2">
          <p className="text-sm font-medium">About Reboot</p>
          <p className="text-xs text-muted-foreground">
            A daily quest game that rewards you for doing things — from the comfort of your bed,
            around the house, or out in the world. Outdoor quests earn 3x XP and can be GPS-verified
            to prove you actually went outside.
          </p>
          <p className="text-xs text-muted-foreground">
            All data is stored locally on your device. No account, no cloud, no tracking.
          </p>
        </CardContent>
      </Card>

      {/* Reset */}
      <Card className="border-red-500/20">
        <CardContent className="p-4">
          {showReset ? (
            <div className="space-y-3">
              <p className="text-sm text-red-400">This will delete all progress. Are you sure?</p>
              <div className="flex gap-2">
                <Button variant="destructive" size="sm" onClick={handleReset}>
                  Yes, reset everything
                </Button>
                <Button variant="outline" size="sm" onClick={() => setShowReset(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <Button
              variant="ghost"
              className="w-full text-muted-foreground hover:text-red-400"
              onClick={() => setShowReset(true)}
            >
              <RotateCcw className="h-4 w-4 mr-2" />
              Reset all data
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
