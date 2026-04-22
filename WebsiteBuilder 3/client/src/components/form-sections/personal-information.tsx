import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UseFormReturn } from "react-hook-form";
import { MembershipFormData } from "@shared/schema";

interface PersonalInformationProps {
  form: UseFormReturn<MembershipFormData>;
}

export function PersonalInformation({ form }: PersonalInformationProps) {
  return (
    <Card>
      <CardHeader className="bg-primary/5 border-b">
        <CardTitle className="flex items-center text-2xl">
          <span className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center text-sm font-bold mr-3">
            1
          </span>
          Información Personal
          <span className="text-gray-500 text-lg ml-2">(Personal Information)</span>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="p-8 space-y-6">
        {/* Profile Picture */}
        <div className="flex flex-col md:flex-row gap-6 items-start">
          <div className="flex-1">
            <FormField
              control={form.control}
              name="profilePicture"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Foto de perfil <span className="text-gray-500">(Profile Picture)</span>
                  </FormLabel>
                  <FormControl>
                    <div className="flex items-center space-x-4">
                      <div className="w-40 h-40 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center bg-gray-50 flex-shrink-0">
                        {field.value ? (
                          <img 
                            src={field.value} 
                            alt="Profile preview" 
                            className="w-full h-full object-cover rounded-lg"
                          />
                        ) : (
                          <div className="text-center">
                            <svg className="w-12 h-12 text-gray-400 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                            <span className="text-sm text-gray-500">Foto</span>
                          </div>
                        )}
                      </div>
                      <div className="flex-1">
                        <Input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              const reader = new FileReader();
                              reader.onload = (e) => {
                                field.onChange(e.target?.result as string);
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                          className="text-sm"
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          Suba una foto de perfil (JPG, PNG, máx. 5MB)
                        </p>
                      </div>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>

        {/* Basic Information Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="fullName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Nombre completo <span className="text-gray-500">(Full Name)</span>
                  <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <Input placeholder="Juan Carlos Pérez" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="dateOfBirth"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Fecha de nacimiento <span className="text-gray-500">(Date of Birth)</span>
                  <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Gender and Email Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="gender"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Género <span className="text-gray-500">(Gender)</span>
                  <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <RadioGroup
                    onValueChange={field.onChange}
                    value={field.value}
                    className="flex flex-col space-y-2"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="Masculino" id="male" />
                      <Label htmlFor="male">Masculino (Male)</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="Femenino" id="female" />
                      <Label htmlFor="female">Femenino (Female)</Label>
                    </div>
                  </RadioGroup>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Correo electrónico <span className="text-gray-500">(Email)</span>
                  <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <Input type="email" placeholder="juan@email.com" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Contact Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="nationality"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Nacionalidad <span className="text-gray-500">(Nationality)</span>
                </FormLabel>
                <FormControl>
                  <Input placeholder="Mexicana" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Address */}
        <FormField
          control={form.control}
          name="address"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                Domicilio <span className="text-gray-500">(Address)</span>
                <span className="text-red-500">*</span>
              </FormLabel>
              <FormControl>
                <Textarea 
                  rows={3} 
                  placeholder="Calle Reforma 123, Colonia Centro, Ciudad de México, CDMX 06000"
                  {...field} 
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Phone Numbers */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Teléfono <span className="text-gray-500">(Phone)</span>
                </FormLabel>
                <FormControl>
                  <Input type="tel" placeholder="(55) 1234-5678" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="mobile"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Celular <span className="text-gray-500">(Mobile)</span>
                </FormLabel>
                <FormControl>
                  <Input type="tel" placeholder="(55) 9876-5432" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Marital Status */}
        <FormField
          control={form.control}
          name="maritalStatus"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                Estado civil <span className="text-gray-500">(Marital Status)</span>
                <span className="text-red-500">*</span>
              </FormLabel>
              <FormControl>
                <RadioGroup 
                  value={field.value} 
                  onValueChange={field.onChange}
                  className="grid grid-cols-2 md:grid-cols-5 gap-4"
                >
                  {[
                    { value: "Soltero(a)", label: "Soltero(a) (Single)" },
                    { value: "Casado(a)", label: "Casado(a) (Married)" },
                    { value: "Divorciado(a)", label: "Divorciado(a) (Divorced)" },
                    { value: "Separado(a)", label: "Separado(a) (Separated)" },
                    { value: "Viudo(a)", label: "Viudo(a) (Widowed)" },
                  ].map((option) => (
                    <div key={option.value} className="flex items-center space-x-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                      <RadioGroupItem value={option.value} id={option.value} />
                      <Label htmlFor={option.value} className="text-sm cursor-pointer">
                        {option.label}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Spouse Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="spouseName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Nombre de esposo(a) <span className="text-gray-500">(Spouse's Name)</span>
                </FormLabel>
                <FormControl>
                  <Input placeholder="María Elena Pérez" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="anniversary"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Aniversario <span className="text-gray-500">(Anniversary)</span>
                </FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Children Information */}
        <div className="space-y-4">
          <Label className="text-sm font-medium text-gray-700">
            Nombre y fecha de nacimiento de sus hijos <span className="text-gray-500">(Children's Names and Dates of Birth)</span>
          </Label>
          
          <div className="overflow-x-auto">
            <table className="w-full border border-gray-200 rounded-lg overflow-hidden">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Nombre (Name)</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Fecha de Nacimiento (DOB)</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Nombre (Name)</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Fecha de Nacimiento (DOB)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {[0, 1, 2, 3].map((rowIndex) => (
                  <tr key={rowIndex} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <FormField
                        control={form.control}
                        name={`children.${rowIndex}.name`}
                        render={({ field }) => (
                          <Input 
                            {...field} 
                            placeholder={rowIndex === 0 ? "Carlos Jr." : ""}
                            className="border-gray-300"
                          />
                        )}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <FormField
                        control={form.control}
                        name={`children.${rowIndex}.dateOfBirth`}
                        render={({ field }) => (
                          <Input type="date" {...field} className="border-gray-300" />
                        )}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <FormField
                        control={form.control}
                        name={`children.${rowIndex + 4}.name`}
                        render={({ field }) => (
                          <Input 
                            {...field} 
                            placeholder={rowIndex === 0 ? "Ana Sofia" : ""}
                            className="border-gray-300"
                          />
                        )}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <FormField
                        control={form.control}
                        name={`children.${rowIndex + 4}.dateOfBirth`}
                        render={({ field }) => (
                          <Input type="date" {...field} className="border-gray-300" />
                        )}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Baptism Information */}
        <div className="space-y-4">
          <Label className="text-sm font-medium text-gray-700">
            Fecha y lugar donde fue bautizado <span className="text-gray-500">(Date and Place of Baptism)</span>
          </Label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="baptismDate"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input type="date" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="baptismPlace"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input placeholder="Iglesia Bautista El Calvario" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>

        {/* Attendance Length */}
        <FormField
          control={form.control}
          name="attendanceLength"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                ¿Hace cuánto tiempo que asiste a la IBB? <span className="text-gray-500">(How long have you been attending IBB?)</span>
              </FormLabel>
              <FormControl>
                <Input placeholder="2 años" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </CardContent>
    </Card>
  );
}
