import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AppSidebar } from '@/components/AppSidebar';
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { PasswordInput } from "@/components/ui/password-input";
import { useAppStore } from '@/store/useAppStore';
import { userShopService } from '@/services/userShopService';
import { apiService } from '@/services/api';
import { useToast } from "@/hooks/use-toast";
import { 
  Settings, 
  User,
  Building,
  Shield,
  Save,
  Upload,
  Globe
} from "lucide-react";

export default function SettingsPage() {
  const { t, i18n } = useTranslation();
  const { updateUserLanguage, currentLanguage, user, updateUser } = useAppStore();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [resetStep, setResetStep] = useState<'initial' | 'otp' | 'newPassword'>('initial');
  const [otpCode, setOtpCode] = useState('');
  const [passwords, setPasswords] = useState({
    new: '',
    confirm: ''
  });

  // Split user name into firstname and lastname
  const nameParts = user?.name?.split(' ') || [];
  const userFirstname = nameParts[0] || "";
  const userLastname = nameParts.slice(1).join(' ') || "";

  const [profile, setProfile] = useState({
    companyName: user?.company || "",
    firstname: userFirstname,
    lastname: userLastname,
    email: user?.email || "",
    phone: user?.phone || "",
    address: user?.address?.street || "",
    city: user?.address?.city || "",
    zipCode: user?.address?.zipCode || "",
    country: user?.address?.country || "",
    taxId: user?.taxId || "",
    website: user?.website || ""
  });

  const handleProfileChange = (field: string, value: string) => {
    setProfile(prev => ({ ...prev, [field]: value }));
  };


  const handleLanguageChange = (language: string) => {
    i18n.changeLanguage(language);
    updateUserLanguage(language);
  };

  const handleProfileSave = async () => {
    if (!user?.userShopId) {
      toast({
        title: t("error"),
        description: t("userShopIdMissing"),
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await userShopService.updateUserShopData(user.userShopId, {
        firstname: profile.firstname,
        lastname: profile.lastname,
        phone: profile.phone,
        website: profile.website,
        language: currentLanguage
      });

      if (response.success) {
        // Update local store with combined name
        const fullName = `${profile.firstname} ${profile.lastname}`.trim();
        updateUser({
          name: fullName,
          email: profile.email,
          phone: profile.phone,
          website: profile.website,
          language: currentLanguage
        });

        toast({
          title: t("success"),
          description: t("profileUpdated")
        });
      } else {
        toast({
          title: t("error"),
          description: response.error || t("updateFailed"),
          variant: "destructive"
        });
      }
    } catch (error) {
      toast({
        title: t("error"),
        description: t("updateFailed"),
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCompanySave = async () => {
    if (!user?.userShopId) {
      toast({
        title: t("error"),
        description: t("userShopIdMissing"),
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await userShopService.updateUserShopData(user.userShopId, {
        company: profile.companyName,
        tax_id: profile.taxId,
        adress: profile.address, // Note: API expects 'adress' not 'address'
        city: profile.city,
        zip: profile.zipCode,
        country: profile.country
      });

      if (response.success) {
        // Update local store
        updateUser({
          company: profile.companyName,
          taxId: profile.taxId,
          address: {
            street: profile.address,
            houseNumber: '',
            zipCode: profile.zipCode,
            city: profile.city,
            country: profile.country
          }
        });

        toast({
          title: t("success"),
          description: t("companyInfoUpdated")
        });
      } else {
        toast({
          title: t("error"),
          description: response.error || t("updateFailed"),
          variant: "destructive"
        });
      }
    } catch (error) {
      toast({
        title: t("error"),
        description: t("updateFailed"),
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const validatePassword = (password: string) => {
    const minLength = password.length >= 8;
    const hasNumber = /[0-9]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasUpperCase = /[A-Z]/.test(password);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    return minLength && hasNumber && hasLowerCase && hasUpperCase && hasSpecial;
  };

  const handleRequestReset = async () => {
    if (!user?.email) {
      toast({
        title: t("error"),
        description: t("emailNotFound"),
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await apiService.requestPasswordReset(user.email);
      
      if (response.success) {
        setResetStep('otp');
        toast({
          title: t("success"),
          description: t("otpSent"),
        });
      } else {
        toast({
          title: t("error"),
          description: response.error || t("resetRequestFailed"),
          variant: "destructive"
        });
      }
    } catch (error) {
      toast({
        title: t("error"),
        description: t("resetRequestFailed"),
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleOtpSubmit = () => {
    if (otpCode.length !== 6) {
      toast({
        title: t("error"),
        description: t("invalidOtpLength"),
        variant: "destructive"
      });
      return;
    }
    setResetStep('newPassword');
  };

  const handlePasswordReset = async () => {
    if (!user?.email) return;

    if (passwords.new !== passwords.confirm) {
      toast({
        title: t("error"),
        description: t("passwordsDoNotMatch"),
        variant: "destructive"
      });
      return;
    }

    if (!validatePassword(passwords.new)) {
      toast({
        title: t("error"),
        description: t("passwordRequirements"),
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await apiService.resetPassword(user.email, otpCode, passwords.new);
      
      if (response.success) {
        toast({
          title: t("success"),
          description: t("passwordResetSuccess"),
        });
        // Reset all fields
        setResetStep('initial');
        setOtpCode('');
        setPasswords({ new: '', confirm: '' });
      } else {
        toast({
          title: t("error"),
          description: response.error || t("passwordResetFailed"),
          variant: "destructive"
        });
      }
    } catch (error) {
      toast({
        title: t("error"),
        description: t("passwordResetFailed"),
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        
        <div className="flex-1">
          <header className="h-12 flex items-center border-b bg-background">
            <SidebarTrigger className="ml-4" />
            <div className="ml-4">
              <h1 className="text-lg font-semibold">{t('settings')}</h1>
            </div>
          </header>

          <main className="p-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
              <div>
                <h1 className="text-3xl font-bold text-foreground mb-2">
                  {t('settings')}
                </h1>
                <p className="text-muted-foreground">
                  {t('settingsDesc')}
                </p>
              </div>
            </div>

            <Tabs defaultValue="profile" className="space-y-6">
              <TabsList>
                <TabsTrigger value="profile" className="flex items-center space-x-2">
                  <User className="h-4 w-4" />
                  <span>{t('profile')}</span>
                </TabsTrigger>
                <TabsTrigger value="company" className="flex items-center space-x-2">
                  <Building className="h-4 w-4" />
                  <span>{t('company')}</span>
                </TabsTrigger>
                <TabsTrigger value="security" className="flex items-center space-x-2">
                  <Shield className="h-4 w-4" />
                  <span>{t('security')}</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="profile">
                <Card>
                  <CardHeader>
                    <CardTitle>{t('personalInfo')}</CardTitle>
                    <CardDescription>
                      {t('personalInfoDesc')}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="flex items-center space-x-4">
                      <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center">
                        <User className="h-8 w-8 text-muted-foreground" />
                      </div>
                      <div>
                        <Button variant="outline" size="sm">
                          <Upload className="h-4 w-4 mr-2" />
                          {t('uploadPhoto')}
                        </Button>
                        <p className="text-sm text-muted-foreground mt-1">
                          {t('jpgPngUp2MB')}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="firstname">{t('firstname')}</Label>
                        <Input 
                          id="firstname"
                          value={profile.firstname}
                          onChange={(e) => handleProfileChange('firstname', e.target.value)}
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="lastname">{t('lastname')}</Label>
                        <Input 
                          id="lastname"
                          value={profile.lastname}
                          onChange={(e) => handleProfileChange('lastname', e.target.value)}
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="email">{t('email')}</Label>
                        <Input 
                          id="email"
                          type="email"
                          value={profile.email}
                          onChange={(e) => handleProfileChange('email', e.target.value)}
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="phone">{t('phone')}</Label>
                        <Input 
                          id="phone"
                          value={profile.phone}
                          onChange={(e) => handleProfileChange('phone', e.target.value)}
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="website">{t('website')}</Label>
                        <Input 
                          id="website"
                          value={profile.website}
                          onChange={(e) => handleProfileChange('website', e.target.value)}
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="language">{t('language')}</Label>
                        <Select value={currentLanguage} onValueChange={handleLanguageChange}>
                          <SelectTrigger>
                            <Globe className="h-4 w-4 mr-2" />
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="en">{t('languageEnglish')}</SelectItem>
                            <SelectItem value="es">{t('languageSpanish')}</SelectItem>
                            <SelectItem value="de">{t('languageGerman')}</SelectItem>
                            <SelectItem value="fr">{t('languageFrench')}</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <Button onClick={handleProfileSave} disabled={isLoading}>
                        <Save className="h-4 w-4 mr-2" />
                        {isLoading ? t('saving') : t('save')}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="company">
                <Card>
                  <CardHeader>
                    <CardTitle>{t('companyInfo')}</CardTitle>
                    <CardDescription>
                      {t('companyInfoDesc')}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="companyName">{t('companyName')}</Label>
                        <Input 
                          id="companyName"
                          value={profile.companyName}
                          onChange={(e) => handleProfileChange('companyName', e.target.value)}
                        />
                      </div>
                      
                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="address">{t('address')}</Label>
                        <Input 
                          id="address"
                          value={profile.address}
                          onChange={(e) => handleProfileChange('address', e.target.value)}
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="city">{t('city')}</Label>
                        <Input 
                          id="city"
                          value={profile.city}
                          onChange={(e) => handleProfileChange('city', e.target.value)}
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="zipCode">{t('zipCode')}</Label>
                        <Input 
                          id="zipCode"
                          value={profile.zipCode}
                          onChange={(e) => handleProfileChange('zipCode', e.target.value)}
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="country">{t('country')}</Label>
                        <Select value={profile.country} onValueChange={(value) => handleProfileChange('country', value)}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Germany">{t('countryGermany')}</SelectItem>
                            <SelectItem value="France">{t('countryFrance')}</SelectItem>
                            <SelectItem value="Spain">{t('countrySpain')}</SelectItem>
                            <SelectItem value="Other">{t('countryOther')}</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="taxId">{t('taxId')}</Label>
                        <Input 
                          id="taxId"
                          value={profile.taxId}
                          onChange={(e) => handleProfileChange('taxId', e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <Button onClick={handleCompanySave} disabled={isLoading}>
                        <Save className="h-4 w-4 mr-2" />
                        {isLoading ? t('saving') : t('save')}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>


              <TabsContent value="security">
                <Card>
                  <CardHeader>
                    <CardTitle>{t('securitySettings')}</CardTitle>
                    <CardDescription>
                      {t('securitySettingsDesc')}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-4">
                      <div>
                        <h4 className="text-sm font-medium mb-4">{t('changePassword')}</h4>
                        <div className="space-y-4">
                          {resetStep === 'initial' && (
                            <>
                              <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
                                <div>
                                  <p className="font-medium">{t('emailAddress')}</p>
                                  <p className="text-sm text-muted-foreground">{user?.email}</p>
                                </div>
                                <Button 
                                  onClick={handleRequestReset}
                                  disabled={isLoading}
                                  variant="outline"
                                >
                                  {isLoading ? t('sending') : t('resetPassword')}
                                </Button>
                              </div>
                            </>
                          )}
                          
                          {resetStep === 'otp' && (
                            <>
                              <div className="space-y-2">
                                <Label htmlFor="otpCode">{t('enterOtpCode')}</Label>
                                <p className="text-sm text-muted-foreground">{t('otpCodeSent')}</p>
                                <div className="flex justify-center py-2">
                                  <InputOTP
                                    maxLength={6}
                                    value={otpCode}
                                    onChange={(value) => setOtpCode(value)}
                                  >
                                    <InputOTPGroup>
                                      <InputOTPSlot index={0} />
                                      <InputOTPSlot index={1} />
                                      <InputOTPSlot index={2} />
                                      <InputOTPSlot index={3} />
                                      <InputOTPSlot index={4} />
                                      <InputOTPSlot index={5} />
                                    </InputOTPGroup>
                                  </InputOTP>
                                </div>
                              </div>
                              <div className="flex gap-2">
                                <Button 
                                  variant="outline"
                                  onClick={() => {
                                    setResetStep('initial');
                                    setOtpCode('');
                                  }}
                                >
                                  {t('cancel')}
                                </Button>
                                <Button 
                                  onClick={handleOtpSubmit}
                                  disabled={otpCode.length !== 6}
                                >
                                  {t('continue')}
                                </Button>
                              </div>
                            </>
                          )}
                          
                          {resetStep === 'newPassword' && (
                            <>
                              <div className="space-y-4">
                                <PasswordInput
                                  value={passwords.new}
                                  onChange={(value) => setPasswords(prev => ({ ...prev, new: value }))}
                                  label={t('newPassword')}
                                />
                                
                                <div className="space-y-2">
                                  <Label htmlFor="confirmPassword">{t('confirmPassword')}</Label>
                                  <Input 
                                    id="confirmPassword" 
                                    type="password"
                                    value={passwords.confirm}
                                    onChange={(e) => setPasswords(prev => ({ ...prev, confirm: e.target.value }))}
                                  />
                                </div>
                              </div>
                              
                              <div className="flex gap-2 mt-4">
                                <Button 
                                  variant="outline"
                                  onClick={() => {
                                    setResetStep('initial');
                                    setOtpCode('');
                                    setPasswords({ new: '', confirm: '' });
                                  }}
                                >
                                  {t('cancel')}
                                </Button>
                                <Button 
                                  onClick={handlePasswordReset}
                                  disabled={isLoading || !validatePassword(passwords.new) || passwords.new !== passwords.confirm}
                                >
                                  {isLoading ? t('saving') : t('resetPassword')}
                                </Button>
                              </div>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="border-t pt-4">
                        <h4 className="text-sm font-medium mb-4">{t('activeSessions')}</h4>
                        <div className="space-y-2">
                          <div className="flex items-center justify-between p-3 border rounded">
                            <div>
                              <p className="font-medium">{t('currentSession')}</p>
                              <p className="text-sm text-muted-foreground">
                                {new Date().toLocaleDateString(currentLanguage === 'de' ? 'de-DE' : currentLanguage === 'es' ? 'es-ES' : currentLanguage === 'fr' ? 'fr-FR' : 'en-US', {
                                  weekday: 'long',
                                  year: 'numeric',
                                  month: 'long',
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </p>
                            </div>
                            <Button variant="outline" size="sm" disabled>
                              {t('revokeAll')}
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}