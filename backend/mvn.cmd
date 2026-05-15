@echo off
setlocal

:: Load environment variables from .env file
if exist .env (
    for /f "usebackq tokens=1,2 delims==" %%A in (".env") do (
        set "%%A=%%B"
    )
)

set "MAVEN_VERSION=3.9.6"
set "MAVEN_ZIP=maven_temp.zip"
set "MAVEN_ROOT=%USERPROFILE%\.mvn_portable"
set "MAVEN_HOME=%MAVEN_ROOT%\apache-maven-%MAVEN_VERSION%"
set "MAVEN_EXE=%MAVEN_HOME%\bin\mvn.cmd"

if not exist "%MAVEN_EXE%" (
    echo ---------------------------------------------------------
    echo  Maven not found! Downloading Apache Maven %MAVEN_VERSION%...
    echo ---------------------------------------------------------
    
    if not exist "%MAVEN_ROOT%" mkdir "%MAVEN_ROOT%"
    
    :: Use curl (built into Windows 10+)
    curl -L "https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/%MAVEN_VERSION%/apache-maven-%MAVEN_VERSION%-bin.zip" -o "%MAVEN_ROOT%\%MAVEN_ZIP%"
    
    if not exist "%MAVEN_ROOT%\%MAVEN_ZIP%" (
        echo ERROR: Download failed. Please download Maven manually from maven.apache.org
        exit /b 1
    )
    
    echo Extracting Maven...
    :: Use tar (built into Windows 10+)
    tar -xf "%MAVEN_ROOT%\%MAVEN_ZIP%" -C "%MAVEN_ROOT%"
    
    del "%MAVEN_ROOT%\%MAVEN_ZIP%"
    
    if not exist "%MAVEN_EXE%" (
        echo ERROR: Extraction failed.
        exit /b 1
    )
    echo  Maven setup complete!
    echo ---------------------------------------------------------
)

call "%MAVEN_EXE%" %*
