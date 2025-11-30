#!/bin/bash

# Kubernetes Manifests Validation Script
# This script validates all K8s manifests using kubectl and kustomize

set -e

echo "🔍 Kubernetes Manifests Validation Script"
echo "=========================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Check if kubectl is installed
if ! command -v kubectl &> /dev/null; then
    echo -e "${RED}❌ kubectl is not installed. Please install kubectl first.${NC}"
    exit 1
fi

echo -e "${GREEN}✓ kubectl found${NC}"

# Check kubectl version
KUBECTL_VERSION=$(kubectl version --client --short 2>/dev/null || kubectl version --client -o json 2>/dev/null | grep gitVersion | cut -d'"' -f4)
echo -e "${BLUE}  kubectl version: ${KUBECTL_VERSION}${NC}"
echo ""

# Function to validate YAML files
validate_yaml() {
    local file=$1
    echo -e "${YELLOW}Validating:${NC} $file"
    
    # Check if file is valid YAML
    if kubectl apply --dry-run=client -f "$file" &> /dev/null; then
        echo -e "${GREEN}  ✓ Valid YAML${NC}"
        return 0
    else
        echo -e "${RED}  ✗ Invalid YAML${NC}"
        kubectl apply --dry-run=client -f "$file" 2>&1 | head -5
        return 1
    fi
}

# Function to validate kustomization
validate_kustomization() {
    local dir=$1
    echo -e "${YELLOW}Validating Kustomization:${NC} $dir"
    
    if kubectl kustomize "$dir" > /dev/null 2>&1; then
        echo -e "${GREEN}  ✓ Valid Kustomization${NC}"
        return 0
    else
        echo -e "${RED}  ✗ Invalid Kustomization${NC}"
        kubectl kustomize "$dir" 2>&1 | head -10
        return 1
    fi
}

# Validate base manifests
echo -e "${BLUE}=== Validating Base Manifests ===${NC}"
echo ""

FAILED_FILES=()

for file in k8s/base/*.yaml; do
    if [ -f "$file" ]; then
        if ! validate_yaml "$file"; then
            FAILED_FILES+=("$file")
        fi
        echo ""
    fi
done

# Validate base kustomization
echo -e "${BLUE}=== Validating Base Kustomization ===${NC}"
echo ""

if ! validate_kustomization "k8s/"; then
    FAILED_FILES+=("k8s/kustomization.yaml")
fi
echo ""

# Validate development overlay
if [ -f "k8s/overlays/development/kustomization.yaml" ]; then
    echo -e "${BLUE}=== Validating Development Overlay ===${NC}"
    echo ""
    
    if ! validate_kustomization "k8s/overlays/development"; then
        FAILED_FILES+=("k8s/overlays/development/kustomization.yaml")
    fi
    echo ""
fi

# Validate production overlay
if [ -f "k8s/overlays/production/kustomization.yaml" ]; then
    echo -e "${BLUE}=== Validating Production Overlay ===${NC}"
    echo ""
    
    if ! validate_kustomization "k8s/overlays/production"; then
        FAILED_FILES+=("k8s/overlays/production/kustomization.yaml")
    fi
    echo ""
fi

# Check for common issues
echo -e "${BLUE}=== Checking for Common Issues ===${NC}"
echo ""

# Check if secrets file contains placeholder values
if grep -q "CHANGE" k8s/base/secrets.yaml; then
    echo -e "${YELLOW}⚠️  Warning: Secrets file contains placeholder values (CHANGE_ME, CHANGE_THIS)${NC}"
    echo -e "${YELLOW}   Please update secrets before deploying to production!${NC}"
    echo ""
fi

# Check if domain names are still defaults
if grep -q "freightdirect.com" k8s/base/ingress.yaml; then
    echo -e "${YELLOW}⚠️  Warning: Ingress uses default domain names${NC}"
    echo -e "${YELLOW}   Please update domain names in k8s/base/ingress.yaml${NC}"
    echo ""
fi

# Check if image tags are using 'latest'
if grep -q "image:.*:latest" k8s/base/*.yaml; then
    echo -e "${YELLOW}⚠️  Warning: Some images are using 'latest' tag${NC}"
    echo -e "${YELLOW}   Consider using specific version tags for production${NC}"
    echo ""
fi

# Summary
echo -e "${BLUE}=== Validation Summary ===${NC}"
echo ""

if [ ${#FAILED_FILES[@]} -eq 0 ]; then
    echo -e "${GREEN}✅ All manifests are valid!${NC}"
    echo ""
    echo -e "${GREEN}You can now deploy using:${NC}"
    echo -e "${BLUE}  Development: kubectl apply -k k8s/overlays/development${NC}"
    echo -e "${BLUE}  Production:  kubectl apply -k k8s/overlays/production${NC}"
    echo -e "${BLUE}  Base:        kubectl apply -k k8s/${NC}"
    echo ""
    exit 0
else
    echo -e "${RED}❌ Validation failed for the following files:${NC}"
    for file in "${FAILED_FILES[@]}"; do
        echo -e "${RED}  - $file${NC}"
    done
    echo ""
    exit 1
fi

