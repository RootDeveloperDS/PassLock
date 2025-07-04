"use client";

import { useState, useTransition, useEffect } from "react";
import { Copy, Check, Lock, RefreshCw } from "lucide-react";

import { generateStrongPassword } from "@/ai/flows/password-generator";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export function PasswordGenerator() {
  const [length, setLength] = useState(16);
  const [password, setPassword] = useState("");
  const [copied, setCopied] = useState(false);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const handleGenerate = () => {
    startTransition(async () => {
      try {
        const result = await generateStrongPassword({ length });
        if (result.password) {
          setPassword(result.password);
          setCopied(false);
        }
      } catch (error) {
        toast({
          variant: "destructive",
          title: "Error generating password",
          description: "There was an issue with the AI service. Please try again.",
        });
      }
    });
  };

  const handleCopy = () => {
    if (!password) return;

    const textArea = document.createElement("textarea");
    textArea.value = password;
    textArea.style.position = "fixed";
    textArea.style.top = "0";
    textArea.style.left = "0";
    textArea.style.width = '2em';
    textArea.style.height = '2em';
    textArea.style.padding = '0';
    textArea.style.border = 'none';
    textArea.style.outline = 'none';
    textArea.style.boxShadow = 'none';
    textArea.style.background = 'transparent';

    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();

    try {
      const successful = document.execCommand('copy');
      if (successful) {
        setCopied(true);
        toast({
          title: "Copied to clipboard!",
          description: "Your new password has been securely copied.",
        });
        setTimeout(() => setCopied(false), 2000);
      } else {
        toast({
          variant: "destructive",
          title: "Copy Failed",
          description: "Unable to copy password to clipboard.",
        });
      }
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Copy Failed",
        description: "An error occurred while trying to copy the password.",
      });
    }

    document.body.removeChild(textArea);
  };

  useEffect(() => {
    handleGenerate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Card className="w-full max-w-md shadow-2xl border-border/60">
      <CardHeader className="text-center">
        <div className="mx-auto bg-primary/10 text-primary rounded-full p-3 w-fit mb-4">
          <Lock className="h-8 w-8" />
        </div>
        <CardTitle className="text-3xl font-headline text-foreground">
          Passlock
        </CardTitle>
        <CardDescription className="text-muted-foreground">
          Your personal AI-powered password generator.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">
        <div className="relative group">
          <Input
            id="password"
            readOnly
            value={password}
            placeholder="Your secure password will appear here"
            className={cn(
              "pr-12 text-lg font-mono tracking-wider h-14 text-center transition-colors",
              password ? "text-foreground" : "text-muted-foreground"
            )}
            aria-label="Generated Password"
          />
          <Button
            size="icon"
            variant="ghost"
            className="absolute right-2 top-1/2 -translate-y-1/2 h-10 w-10 text-muted-foreground hover:text-foreground"
            onClick={handleCopy}
            disabled={!password || copied}
            aria-label="Copy password"
          >
            {copied ? (
              <Check className="h-5 w-5 text-primary" />
            ) : (
              <Copy className="h-5 w-5" />
            )}
          </Button>
        </div>
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <Label
              htmlFor="length"
              className="text-base font-medium text-muted-foreground"
            >
              Password Length
            </Label>
            <span className="text-xl font-mono font-bold w-16 text-center rounded-md bg-muted px-2 py-1 text-foreground">
              {length}
            </span>
          </div>
          <Slider
            id="length"
            min={8}
            max={128}
            step={1}
            value={[length]}
            onValueChange={(values) => setLength(values[0])}
            aria-label="Password length slider"
          />
        </div>
      </CardContent>
      <CardFooter>
        <Button
          className="w-full h-14 text-lg font-semibold"
          onClick={handleGenerate}
          disabled={isPending}
        >
          {isPending ? (
            <RefreshCw className="mr-2 h-5 w-5 animate-spin" />
          ) : (
            <RefreshCw className="mr-2 h-5 w-5" />
          )}
          {isPending ? "Generating..." : "Generate New Password"}
        </Button>
      </CardFooter>
    </Card>
  );
}
