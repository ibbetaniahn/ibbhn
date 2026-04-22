import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UseFormReturn } from "react-hook-form";
import { MembershipFormData } from "@shared/schema";

interface TestimonyOfSalvationProps {
  form: UseFormReturn<MembershipFormData>;
}

export function TestimonyOfSalvation({ form }: TestimonyOfSalvationProps) {
  const testimonyQuestions = [
    {
      name: "lifeBeforeSalvation" as const,
      question: "¿Cómo era su vida antes de su salvación?",
      englishQuestion: "(What was your life like before your salvation?)",
      placeholder: "Describa brevemente cómo era su vida antes de conocer a Cristo...",
    },
    {
      name: "howHeardGospel" as const,
      question: "¿Cómo conoció el evangelio?",
      englishQuestion: "(How did you come to know the gospel?)",
      placeholder: "Comparta cómo llegó a escuchar y entender el evangelio...",
    },
    {
      name: "lifeAfterSalvation" as const,
      question: "¿Cómo ha cambiado su vida después de su salvación?",
      englishQuestion: "(How has your life changed since your salvation?)",
      placeholder: "Describa los cambios que ha experimentado desde su salvación...",
    },
    {
      name: "whatIsGospel" as const,
      question: "¿Qué es el evangelio?",
      englishQuestion: "(What is the gospel?)",
      placeholder: "Explique con sus propias palabras qué es el evangelio...",
    },
  ];

  return (
    <Card>
      <CardHeader className="bg-primary/5 border-b">
        <CardTitle className="flex items-center text-2xl">
          <span className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center text-sm font-bold mr-3">
            3
          </span>
          Testimonio de Salvación
          <span className="text-gray-500 text-lg ml-2">(Testimony of Salvation)</span>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="p-8 space-y-8">
        <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded-r-lg">
          <p className="text-sm text-gray-700 leading-relaxed">
            Please share with us your personal testimony of salvation.
          </p>
        </div>

        {testimonyQuestions.map((q) => (
          <FormField
            key={q.name}
            control={form.control}
            name={q.name}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium text-gray-700">
                  {q.question}
                  <span className="text-gray-500 block mt-1">{q.englishQuestion}</span>
                </FormLabel>
                <FormControl>
                  <Textarea 
                    rows={4} 
                    placeholder={q.placeholder}
                    className="resize-none"
                    {...field}
                    value={field.value || ""}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        ))}
      </CardContent>
    </Card>
  );
}