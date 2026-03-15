@REM ----------------------------------------------------------------------------
@REM Licensed to the Apache Software Foundation (ASF) under one
@REM or more contributor license agreements.  See the NOTICE file
@REM distributed with this work for additional information
@REM regarding copyright ownership.  The ASF licenses this file
@REM to you under the Apache License, Version 2.0 (the
@REM "License"); you may not use this file except in compliance
@REM with the License.  You may obtain a copy of the License at
@REM
@REM    http://www.apache.org/licenses/LICENSE-2.0
@REM
@REM Unless required by applicable law or agreed to in writing,
@REM software distributed under the License is distributed on an
@REM "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
@REM KIND, either express or implied.  See the License for the
@REM specific language governing permissions and limitations
@REM under the License.
@REM ----------------------------------------------------------------------------

@REM Begin all REM://lines...
@echo off

@REM Set the current directory to the location of this script
set WRAPPER_LAUNCHER=org.apache.maven.wrapper.MavenWrapperMain

@setlocal
set ERROR_CODE=0

@REM To isolate internal variables from possible post scripts, we use another setlocal
@setlocal

@REM ==== START VALIDATION ====
if NOT "%JAVA_HOME%"=="" goto OkJHome
for /f "tokens=*" %%i in ('where java') do set "JAVA_EXE=%%i"
if exist "%JAVA_EXE%" goto init
echo Error: JAVA_HOME is not set and no 'java' command could be found in your PATH.
goto error

:OkJHome
set "JAVA_EXE=%JAVA_HOME%\bin\java.exe"
if exist "%JAVA_EXE%" goto init
echo Error: JAVA_HOME is set to an invalid directory: %JAVA_HOME%
goto error

:init
@REM Find the project basedir
set MAVEN_PROJECTBASEDIR=%~dp0

@REM Find the wrapper jar, download if missing
set WRAPPER_JAR="%MAVEN_PROJECTBASEDIR%.mvn\wrapper\maven-wrapper.jar"

@REM Download wrapper jar if not present
if exist %WRAPPER_JAR% goto runWrapper

echo Downloading Maven Wrapper...
@REM Fallback: download Maven directly and use it
set MAVEN_HOME=%MAVEN_PROJECTBASEDIR%.mvn\wrapper\maven-dist

@REM Read properties file for distribution URL
for /f "tokens=1,* delims==" %%a in (%MAVEN_PROJECTBASEDIR%.mvn\wrapper\maven-wrapper.properties) do (
    if "%%a"=="distributionUrl" set DOWNLOAD_URL=%%b
)

if not exist "%MAVEN_HOME%\bin\mvn.cmd" (
    echo Downloading Maven from %DOWNLOAD_URL%...
    mkdir "%MAVEN_HOME%" 2>nul
    powershell -Command "& {Invoke-WebRequest -Uri '%DOWNLOAD_URL%' -OutFile '%MAVEN_HOME%\maven.zip'; Expand-Archive -Path '%MAVEN_HOME%\maven.zip' -DestinationPath '%MAVEN_HOME%' -Force; Remove-Item '%MAVEN_HOME%\maven.zip'}"
    @REM Move contents up one level
    for /d %%i in (%MAVEN_HOME%\apache-maven-*) do (
        xcopy /s /e /y "%%i\*" "%MAVEN_HOME%\" >nul
        rmdir /s /q "%%i"
    )
)

"%MAVEN_HOME%\bin\mvn.cmd" %*
if ERRORLEVEL 1 goto error
goto end

:runWrapper
"%JAVA_EXE%" %MAVEN_OPTS% -cp %WRAPPER_JAR% %WRAPPER_LAUNCHER% %*
if ERRORLEVEL 1 goto error
goto end

:error
set ERROR_CODE=1

:end
@endlocal & set ERROR_CODE=%ERROR_CODE%
exit /B %ERROR_CODE%
