import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";

export default async function TestAuthPage() {
  let result = "";
  let error = "";

  try {
    // Test 1: Check if user exists
    const user = await prisma.user.findUnique({
      where: { email: "admin@platform.com" }
    });

    if (!user) {
      error = "User not found in database";
    } else {
      result += `✅ User found: ${user.email}\n`;
      result += `ID: ${user.id}\n`;
      result += `Name: ${user.fullName}\n`;
      
      // Test 2: Verify password
      const testPassword = "password123";
      const isValid = await bcrypt.compare(testPassword, user.passwordHash);
      
      if (isValid) {
        result += `✅ Password verification: SUCCESS\n`;
      } else {
        result += `❌ Password verification: FAILED\n`;
        error = "Password hash doesn't match";
      }
      
      // Test 3: Check roles
      const roles = await prisma.userJournalRole.findMany({
        where: { userId: user.id },
        include: { journal: true }
      });
      
      result += `\n📋 Roles (${roles.length}):\n`;
      roles.forEach(role => {
        result += `  - ${role.role} at ${role.journal.name}\n`;
      });
    }
  } catch (e: any) {
    error = `Database error: ${e.message}`;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold mb-4">Authentication Test</h1>
        
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded mb-4">
            <strong>Error:</strong> {error}
          </div>
        )}
        
        {result && (
          <div className="bg-white border border-gray-200 p-4 rounded">
            <pre className="whitespace-pre-wrap font-mono text-sm">{result}</pre>
          </div>
        )}
        
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded">
          <h2 className="font-bold mb-2">Test Credentials:</h2>
          <p>Email: admin@platform.com</p>
          <p>Password: password123</p>
          
          <div className="mt-4">
            <a 
              href="/login" 
              className="inline-block px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Go to Login Page
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
